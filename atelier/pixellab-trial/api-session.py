import base64, getpass, json, sys, urllib.request, urllib.error
from pathlib import Path

key = getpass.getpass('PixelLab key (hidden): ')
base = 'https://api.pixellab.ai/v2'

def request(path, payload=None):
    req = urllib.request.Request(base + path, data=None if payload is None else json.dumps(payload).encode(), headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as response:
            return json.load(response)
    except urllib.error.HTTPError as e:
        # Never print request headers or echoed request bodies.
        return {'http_error': e.code, 'reason': e.reason}

print(json.dumps({'balance': request('/balance')}), flush=True)
for line in sys.stdin:
    try:
        cmd = json.loads(line)
        if cmd['op'] == 'quit':
            break
        if cmd['op'] == 'balance':
            print(json.dumps(request('/balance')), flush=True)
        elif cmd['op'] == 'submit':
            folder = Path(cmd['folder'])
            payload = json.loads((folder / 'request.json').read_text())
            out = request('/generate-with-style-v2', payload)
            (folder / 'submission.json').write_text(json.dumps(out, indent=2))
            print(json.dumps({'asset': folder.name, **out}), flush=True)
        elif cmd['op'] == 'poll':
            folder = Path(cmd['folder'])
            job = json.loads((folder / 'submission.json').read_text())['background_job_id']
            out = request('/background-jobs/' + job)
            (folder / 'response.json').write_text(json.dumps(out))
            last = out.get('last_response') or {}
            print(json.dumps({'asset': folder.name, 'status': out.get('status'), 'usage': out.get('usage'), 'response_keys': list(last), 'http_error': out.get('http_error')}), flush=True)
    except Exception as e:
        print(json.dumps({'error_type': type(e).__name__}), flush=True)
