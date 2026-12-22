API CONTRACT USED IN THIS PROJECT

The supplied api.json file describes:
- GET /labs/api/dishes
- GET /labs/api/dishes/{id}
- GET /labs/api/orders?api_key=...
- GET /labs/api/orders/{id}?api_key=...
- POST /labs/api/orders?api_key=...
- PUT /labs/api/orders/{id}?api_key=...
- DELETE /labs/api/orders/{id}?api_key=...
- GET /images/{path}
- GET /health

The included server.py is a LOCAL DEMONSTRATION EMULATOR implementing these routes.
It is not the university's production server.
The official server base URL was not present in the supplied api.json file and was
unavailable during the user's API checks. Keep this distinction clear in the report.
