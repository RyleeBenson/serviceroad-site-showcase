"""Camera path math for the v9 hero spine (pure Python, no bpy).

A key is (u, cam_xyz, tgt_xyz, lens) with u the shot fraction in [0, 1].
Positions follow a Catmull-Rom spline through every key, so the camera never stops dead
at a key; time inside each segment is eased with a quintic, and lens is eased linearly
per segment (monotonic between keys, no overshoot).
"""


def smooth(t):
    return t * t * t * (t * (6 * t - 15) + 10)


def _cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return tuple(0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
                 for a, b, c, d in zip(p0, p1, p2, p3))


def key_at(u, keys):
    u = min(1.0, max(0.0, u))
    if u <= keys[0][0]:
        k = keys[0]; return tuple(k[1]), tuple(k[2]), k[3]
    if u >= keys[-1][0]:
        k = keys[-1]; return tuple(k[1]), tuple(k[2]), k[3]
    i = max(j for j in range(len(keys) - 1) if keys[j][0] <= u)
    k0, k1 = keys[i], keys[i + 1]
    t = (u - k0[0]) / (k1[0] - k0[0])
    if t == 0:
        return tuple(k0[1]), tuple(k0[2]), k0[3]
    km, kp = keys[max(0, i - 1)], keys[min(len(keys) - 1, i + 2)]
    e = smooth(t)
    cam = _cr(km[1], k0[1], k1[1], kp[1], e)
    tgt = _cr(km[2], k0[2], k1[2], kp[2], e)
    lens = k0[3] + (k1[3] - k0[3]) * e
    return cam, tgt, lens


def _herm(p0, p1, m0, m1, t, h):
    t2, t3 = t * t, t * t * t
    a, b, c, d = 2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2
    return tuple(a * x0 + b * h * v0 + c * x1 + d * h * v1 for x0, x1, v0, v1 in zip(p0, p1, m0, m1))


def flow_at(u, keys, v0_cam, v0_tgt=None, v0_lens=0.0):
    """Like key_at, but the camera keeps moving through every key: a cubic Hermite in u whose velocity at an
    interior key is the slope between its neighbours, at the first key the hand-off velocity (v0_*, units per
    unit u) of whatever drove the camera before it, and zero at the last key so the shot lands.
    Position and velocity are continuous in u, so nothing lurches at a key."""
    u = min(1.0, max(keys[0][0], u))
    if u >= keys[-1][0]:
        k = keys[-1]; return tuple(k[1]), tuple(k[2]), k[3]
    us = [k[0] for k in keys]
    def tan(idx, j):
        if idx == 0:
            return ((v0_cam, v0_tgt if v0_tgt is not None else v0_cam, (v0_lens,))[j])
        if idx == len(keys) - 1:
            return (0.0,) * (1 if j == 2 else 3)
        a, b = keys[idx - 1], keys[idx + 1]
        pa, pb = (a[1], a[2], (a[3],))[j], (b[1], b[2], (b[3],))[j]
        return tuple((y - x) / (b[0] - a[0]) for x, y in zip(pa, pb))
    i = max(j for j in range(len(keys) - 1) if us[j] <= u)
    k0, k1 = keys[i], keys[i + 1]
    h = k1[0] - k0[0]; t = (u - k0[0]) / h
    cam = _herm(k0[1], k1[1], tan(i, 0), tan(i + 1, 0), t, h)
    tgt = _herm(k0[2], k1[2], tan(i, 1), tan(i + 1, 1), t, h)
    lens = _herm((k0[3],), (k1[3],), tan(i, 2), tan(i + 1, 2), t, h)[0]
    lo, hi = min(k0[3], k1[3]), max(k0[3], k1[3])
    return cam, tgt, min(hi, max(lo, lens))
