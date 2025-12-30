package com.webapp.service;

import com.webapp.Repository.ProductRepository;
import com.webapp.model.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ProductService {

    public ProductRepository repo;

    @Autowired
    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    public List<Product> findAllProducts() {
        return repo.findAll();
    }

    public Product findProduct(int id) {
        return repo.findById(id).orElse(null);
    }

    public Product addProduct(Product product, MultipartFile image) throws IOException {
        product.setImageName(image.getOriginalFilename());
        product.setImageType(image.getContentType());
        product.setImage(image.getBytes());
        return repo.save(product);
    }


    public void delete(int id) {
        repo.deleteById(id);
    }

    public List<Product> searchProduct(String name) {

        return repo.searchItem(name);
    }
}
