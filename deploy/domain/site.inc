root /var/www/dobromath.online/site;
index index.html;
client_max_body_size 64k;
add_header X-Content-Type-Options nosniff always;
add_header Referrer-Policy same-origin always;
add_header Content-Security-Policy "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self' https://telegram.org; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri 'none'" always;
expires -1;

location ~ ^/(api|health)$ {
    proxy_pass http://127.0.0.1:3170;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header Connection "";
    proxy_http_version 1.1;
    proxy_read_timeout 45s;
    expires off;
}

location = /manifest.webmanifest { default_type application/manifest+json; }
location ~ /\. { return 404; }
location ~ \.[^/]+$ { try_files $uri =404; }
location / { try_files $uri /index.html; }
