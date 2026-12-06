"""Interactive PixelLab client. Credentials stay in memory, never in payload files."""
import getpass, json, sys, urllib.request, urllib.error
from pathlib import Path

key = getpass.getpass('PixelLab key (hidden): ')
def request(path, payload=None):
    req=urllib.request.Request('https://api.pixellab.ai/v2'+path,data=None if payload is None else json.dumps(payload).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=180) as r:return json.load(r)
    except urllib.error.HTTPError as e:return {'http_error':e.code,'reason':e.reason}
print(json.dumps({'balance':request('/balance')}),flush=True)
for line in sys.stdin:
    try:
        cmd=json.loads(line)
        if cmd['op']=='quit':break
        if cmd['op']=='balance':
            out=request('/balance')
            if cmd.get('save'):Path(cmd['save']).write_text(json.dumps(out,indent=2))
            print(json.dumps(out),flush=True);continue
        folder=Path(cmd['folder'])
        if cmd['op']=='submit':
            if (folder/'submission.json').exists():
                print(json.dumps({'asset':folder.name,'skipped':'already submitted'}),flush=True);continue
            job=json.loads((folder/'job.json').read_text())
            out=request(job['endpoint'],json.loads((folder/'request.json').read_text()))
            (folder/'submission.json').write_text(json.dumps(out))
            if 'background_job_id' not in out and 'http_error' not in out:
                (folder/'response.json').write_text(json.dumps({'status':'completed','usage':out.get('usage'),'last_response':out}))
            print(json.dumps({'asset':folder.name,'job':out.get('background_job_id'),'usage':out.get('usage'),'http_error':out.get('http_error'),'keys':list(out)}),flush=True)
        elif cmd['op']=='poll':
            submitted=json.loads((folder/'submission.json').read_text())
            if 'background_job_id' not in submitted:continue
            out=request('/background-jobs/'+submitted['background_job_id'])
            (folder/'response.json').write_text(json.dumps(out))
            last=out.get('last_response') or {}
            print(json.dumps({'asset':folder.name,'status':out.get('status'),'usage':out.get('usage'),'action':last.get('action'),'progress':last.get('progress'),'keys':list(last),'http_error':out.get('http_error')}),flush=True)
    except Exception as e:print(json.dumps({'error_type':type(e).__name__}),flush=True)
