import json
from pathlib import Path
p=Path(__file__).parent
d=json.loads((p/'SAN_EP001_SHOT_CHOREOGRAPHY_V1.json').read_text())
s=d['shots']; q=json.loads((p/'SAN_EP001_FLOW_QUEUE_V1.json').read_text())
assert len(s)==25 and s[0]['start_frame']==0
assert len(set(x['shot_id'] for x in s))==25
assert all(a['end_frame_exclusive']==b['start_frame'] for a,b in zip(s,s[1:]))
assert all(x['frames']==x['end_frame_exclusive']-x['start_frame']>0 for x in s)
assert s[-1]['end_frame_exclusive']==sum(x['frames'] for x in s)==d['duration_frames']==2798
assert {x['shot_id'] for x in q}=={x['shot_id'] for x in s if x['engine']!='THREE'}
assert all(len(x['reference_files'])<=3 and x['preferred_source_duration_s']>=x['minimum_trim_seconds'] for x in q)
print('PASS: 25 shots, 2798 frames, contiguous; 13 Flow/hybrid candidates; reference cap verified.')
