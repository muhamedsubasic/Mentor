# Mentor – production image: Apache + PHP 8.5 serving frontend/ and backend/
#
#   docker build -t mentor .
#   docker run -p 8080:80 -e DB_HOST=... -e DB_PASSWORD=... -e JWT_SECRET=... mentor
#
# All secrets come from ENVIRONMENT VARIABLES (read by Config::get_env) – never baked into the image.

FROM php:8.5-apache

# PHP extension for MySQL + Apache mod_rewrite (needed by backend/.htaccess)
RUN apt-get update && apt-get install -y --no-install-recommends unzip ca-certificates \
    && docker-php-ext-install pdo_mysql \
    && a2enmod rewrite \
    && sed -i 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && echo "date.timezone=Europe/Sarajevo" > "$PHP_INI_DIR/conf.d/timezone.ini" \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY frontend/ frontend/
COPY backend/ backend/
COPY docker/index.html index.html

# config.php is NOT in Git; in the container it is the template, which reads environment variables.
RUN cd backend && composer install --no-dev --no-interaction --optimize-autoloader \
    && cp config/config.example.php config/config.php \
    && mkdir -p logs && chown -R www-data:www-data logs

EXPOSE 80
