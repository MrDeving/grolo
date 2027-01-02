@echo off
title Grolo phone preview
cd /d "%~dp0"
python -c "import socket, http.server as h; s=socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(('10.255.255.255', 1)); ip=s.getsockname()[0]; H=h.SimpleHTTPRequestHandler; end=H.end_headers; H.end_headers=lambda r: (r.send_header('Cache-Control', 'no-store'), end(r)); print(); print('  On your phone open:  http://' + ip + ':8000/preview.html'); print('  Close this window to stop.'); print(flush=True); h.ThreadingHTTPServer(('0.0.0.0', 8000), H).serve_forever()"
pause