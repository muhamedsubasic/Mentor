# Deployment: Azure for Students

```
push to main ─► GitHub Actions: check ─► build Docker image ─► ghcr.io ─► Azure App Service ─► https://<app>.azurewebsites.net
                                                                              │
                                                                              ├─ TLS ─► Azure Database for MySQL
                                                                              └───────► ExchangeRate-API
```

One container (`Dockerfile`) serves `frontend/` and `backend/`, so the API has the same domain and no CORS is needed. It has no secrets inside: `config.php` is a copy of `config.example.php`, which reads **environment variables**.

Azure's own PHP image uses NGINX, which ignores our `.htaccess`. That is why we bring our own Apache container.

## 1. Azure account
1. Open <https://azure.microsoft.com/free/students> and sign in with the university email. You get $100 credit, no card needed.
2. Portal → **Cost Management → Budgets** → add a budget (e.g. $10 per month) with an email alert.

## 2. Hosted MySQL
Portal → **Create a resource → Azure Database for MySQL Flexible Server**

| Setting | Value |
|---|---|
| Resource group | `mentor` (new) |
| Region | one your student subscription allows (e.g. Sweden Central, Poland Central); use the same region for the app |
| MySQL version | 8.0 or newer |
| Compute + storage | **Burstable, Standard_B1ms**, smallest storage, no high availability |
| Authentication | MySQL authentication; choose an admin name and a strong password |
| Networking | **Public access**; tick **Allow public access from any Azure service**; **Add current client IP address** |

The connectivity method (public/private) cannot be changed later. Before you click Create, check the estimated price: B1ms is listed as free for new customers (750 hours per month, 12 months).

### Import the database (once)
`mentorcourses.sql` starts with `DROP DATABASE`: importing it again deletes everything on the server.

Open **Cloud Shell** (icon `>_` in the portal, Bash), upload `database/mentorcourses.sql`, then:

```bash
mysql -h <server>.mysql.database.azure.com -u <admin> -p --ssl < mentorcourses.sql
```

If the client does not know `--ssl`, use `--ssl-mode=REQUIRED`. MySQL Workbench works too (Server → Data Import).

## 3. Build the image
1. Merge `milestone5` into `main`. GitHub → **Actions**: the jobs *check* and *image* must be green (*deploy* is skipped for now).
2. GitHub profile → **Packages → mentor → Package settings → Change visibility → Public**, so Azure can download it. The image contains no secrets.
3. Copy the image name from the package page: `ghcr.io/muhamedsubasic/mentor:<commit>`.

## 4. App Service
Portal → **Create a resource → Web App**

| Setting | Value |
|---|---|
| Name | e.g. `mentor-courses`; it becomes the live link |
| Publish | **Container** |
| Operating system | Linux |
| Region | the same as the database |
| Pricing plan | **Basic B1**; check the price against your credit |
| Container tab | Image source **Other container registries**, access type **Public**, server `https://ghcr.io`, image and tag from step 3, port 80 |

Then **Settings → Environment variables → App settings**:

| Name | Value |
|---|---|
| `DB_HOST` | `<server>.mysql.database.azure.com` |
| `DB_NAME` | `mentorcourses` |
| `DB_USER` / `DB_PASSWORD` | the MySQL admin from step 2 |
| `DB_SSL_CA` | `/etc/ssl/certs/ca-certificates.crt` |
| `JWT_SECRET` | a **new** value: `php -r "echo bin2hex(random_bytes(32));"` |
| `EXCHANGE_API_KEY` | your ExchangeRate-API key |
| `LOG_DIR` | `/home/mentor-logs` |
| `WEBSITES_ENABLE_APP_SERVICE_STORAGE` | `true` (keeps `/home`, and so the logs, after a restart) |

**Apply**, then under **Settings → Configuration** turn on **HTTPS Only**.

## 5. Automatic deployment
1. App Service → **Configuration → General settings → SCM Basic Auth Publishing Credentials: On** (otherwise there is no publish profile).
2. **Overview → Download publish profile**.
3. GitHub repository → **Settings → Secrets and variables → Actions**:
   - secret `AZURE_WEBAPP_PUBLISH_PROFILE` = the content of that file
   - variable `AZURE_WEBAPP_NAME` = the name of the app
4. Run the workflow again: the job *deploy* now runs too, and on every push to `main`.

## 6. Check the live application
- `https://<app>.azurewebsites.net` opens the home page **with courses** (the database works).
- Log in with both test accounts from the README; open the admin panel.
- Course details → **Convert** shows a price (the external API works).
- DevTools → Network → an API request → the four security headers.
- `https://<app>.azurewebsites.net/backend/logs/info.log` → **403**.
- Put the live link into the README.

## When something does not work

| Symptom | Where to look |
|---|---|
| "Application Error" | App Service → **Log stream**; the image name or the package visibility is wrong |
| The page opens, every request answers 500 | the real error is in `/home/mentor-logs/error.log` (**Development Tools → Advanced Tools → Go → File manager / Bash**) |
| `Access denied for user` | `DB_USER`, `DB_PASSWORD` |
| `Connections using insecure transport are prohibited` | `DB_SSL_CA` is missing |
| Connection timeout | the MySQL firewall does not allow Azure services |
| Convert answers 503 | `EXCHANGE_API_KEY` |

After the grading you can delete the resource group `mentor`: this removes everything and stops all costs.
