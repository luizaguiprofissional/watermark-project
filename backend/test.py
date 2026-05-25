import requests

r = requests.post('http://127.0.0.1:8000/process', data={
    'output_dir': '',
    'workers': 4,
    'wm_scale': 20,
    'wm_opacity': 100
})
print("STATUS:", r.status_code)
print("BODY:", r.text)
