//! Game-space elastic relaxation kernel. No cartridge parameters, measured
//! tissue coefficients, penetration calculations, or real-world predictions.
use std::slice;
#[no_mangle]
pub extern "C" fn alloc_words(words: usize) -> *mut u32 {
    let mut buf = vec![0_u32; words].into_boxed_slice();
    let ptr = buf.as_mut_ptr();
    std::mem::forget(buf);
    ptr
}
/// All memory belongs to the worker for its lifetime. Inputs are disjoint
/// allocations; edges contain validated node indices from the JS lattice.
#[no_mangle]
pub unsafe extern "C" fn relax(
    u: *mut f32, v: *mut f32, rest: *const f32, damage: *const f32,
    edges: *const u32, n: usize, edge_count: usize,
) -> i32 {
    let u = slice::from_raw_parts_mut(u, n*3);
    let v = slice::from_raw_parts_mut(v, n*3);
    let rest = slice::from_raw_parts(rest, n*3);
    let damage = slice::from_raw_parts(damage, n);
    let edges = slice::from_raw_parts(edges, edge_count*2);
    let dt = 1.0_f32/120.0;
    for edge in edges.chunks_exact(2) {
        let a = edge[0] as usize;
        let b = edge[1] as usize;
        if a>=n || b>=n { return -1; }
        let f = 22.0*(1.0-0.55*damage[a].max(damage[b]));
        for d in 0..3 {
            let i=a*3+d; let j=b*3+d;
            let q=(u[j]-u[i])*f*dt;
            v[i]+=q; v[j]-=q;
        }
    }
    for i in 0..n {
        for d in 0..3 {
            let k=i*3+d;
            v[k]=(v[k]-u[k]*11.0*dt)*0.979;
            u[k]+=v[k]*dt;
            if !u[k].is_finite() || !v[k].is_finite() { return -2; }
        }
        let k=i*3+1;
        if rest[k]+u[k]< -0.525 {
            u[k]=-0.525-rest[k]; v[k]=v[k].max(0.0);
        }
    }
    0
}
