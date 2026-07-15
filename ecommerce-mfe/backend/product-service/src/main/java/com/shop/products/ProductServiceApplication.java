package com.shop.products;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class ProductServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProductServiceApplication.class, args);
    }

    /**
     * Seeds a handful of demo products on startup so the catalog micro app
     * has something to render out of the box. Remove in a real deployment
     * where data comes from migrations / an admin tool.
     */
    @Bean
    CommandLineRunner seedData(ProductRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.save(new Product(null, "Mechanical Keyboard", "Hot-swappable, RGB backlit.", 89.99, "/images/keyboard.png", 42));
                repository.save(new Product(null, "Wireless Mouse", "Ergonomic, 2.4GHz + Bluetooth.", 34.50, "/images/mouse.png", 120));
                repository.save(new Product(null, "USB-C Hub", "7-in-1, HDMI + SD card reader.", 45.00, "/images/hub.png", 65));
            }
        };
    }
}
