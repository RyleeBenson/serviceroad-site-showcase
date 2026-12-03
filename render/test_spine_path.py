from spine_path import key_at, smooth
KEYS=[(0.0,(0,0,90),(0,0,0),30),(0.5,(40,10,2),(30,4,1.2),85),(1.0,(80,40,60),(80,60,0),35)]
def test_endpoints(): assert key_at(0.0,KEYS)[0]==(0,0,90) and key_at(1.0,KEYS)[2]==35
def test_passes_through_middle_key(): c,t,l=key_at(0.5,KEYS); assert max(abs(a-b) for a,b in zip(c,(40,10,2)))<1e-6 and abs(l-85)<1e-6
def test_monotonic_lens_inside_segment(): ls=[key_at(u/100,KEYS)[2] for u in range(0,51)]; assert all(b>=a-1e-9 for a,b in zip(ls,ls[1:]))
def test_smooth_is_c2_at_ends(): assert smooth(0)==0 and smooth(1)==1 and abs(smooth(0.5)-0.5)<1e-9

def _vel(f,u,h=1e-4):
    a,b=f(u-h)[0],f(u+h)[0]; return tuple((y-x)/(2*h) for x,y in zip(a,b))
def test_flow_never_stops_at_interior_keys():
    from spine_path import flow_at
    V0=(120.0,0.0,0.0)
    f=lambda u: flow_at(u,KEYS,V0)
    for u in (0.5,):
        l,r=_vel(f,u-2e-4),_vel(f,u+2e-4)
        assert sum(abs(x) for x in l)>1 and max(abs(a-b) for a,b in zip(l,r))<1.0   # moving, and no speed break
def test_flow_starts_with_handoff_velocity():
    from spine_path import flow_at
    V0=(120.0,0.0,0.0)
    v=_vel(lambda u: flow_at(u,KEYS,V0),0.0+2e-4)
    assert abs(v[0]-120)<2 and abs(v[1])<2
def test_flow_passes_through_keys():
    from spine_path import flow_at
    c,t,l=flow_at(0.5,KEYS,(0,0,0)); assert max(abs(a-b) for a,b in zip(c,(40,10,2)))<1e-6 and abs(l-85)<1e-6

if __name__ == '__main__':
    import sys
    names = [n for n in sorted(globals()) if n.startswith('test_')]
    bad = 0
    for n in names:
        try: globals()[n](); print('PASS', n)
        except Exception as e: bad += 1; print('FAIL', n, repr(e))
    print(f'{len(names)-bad}/{len(names)} passed'); sys.exit(1 if bad else 0)
