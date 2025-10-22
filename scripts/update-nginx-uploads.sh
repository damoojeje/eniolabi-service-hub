#!/bin/bash

echo "Updating nginx configuration for static file serving..."

# Create nginx snippet for uploads
sudo tee /etc/nginx/snippets/uploads.conf > /dev/null << 'EOF'
# Serve uploads directory
location /uploads/ {
    alias /var/www/eniolabi.com/public/uploads/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    access_log off;
}
EOF

echo "Nginx snippet created. Please add the following line to your site configuration:"
echo "include /etc/nginx/snippets/uploads.conf;"
echo ""
echo "Then run: sudo nginx -t && sudo systemctl reload nginx"
