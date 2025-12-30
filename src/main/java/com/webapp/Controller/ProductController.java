package com.webapp.Controller;

import com.webapp.model.Product;
import com.webapp.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/home")
public class ProductController {

    private final ProductService service;

    @Autowired
    public ProductController(ProductService service) {
        this.service = service;
    }

//    @RequestMapping("")
//    public String greet(){
//        return "Hello To My Application";
//    }

    @GetMapping("/products")
    public ResponseEntity<?> findAll(){
        if (service.findAllProducts() != null) {
            return new ResponseEntity<>(service.findAllProducts(), HttpStatus.OK);
        }
        else  {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> findProduct(@PathVariable int id){
        if (service.findProduct(id)!=null) {
            return new ResponseEntity<>(service.findProduct(id),HttpStatus.OK);
        }
        else  {
            return new ResponseEntity<>("No Product Exists From that id",HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/addProduct")
    public ResponseEntity<?> addProduct(@RequestPart Product product,@RequestPart MultipartFile image){
        try {
            service.addProduct(product,image);
            return new ResponseEntity<>("Product Created Successfully",HttpStatus.CREATED);
        } catch (IOException e) {
            return new ResponseEntity<>("Product Not Added",HttpStatus.INTERNAL_SERVER_ERROR);
        }

    }

    @GetMapping("/getImage/{id}")
    public ResponseEntity<byte[]> getImage(@PathVariable int id){
        if(service.findProduct(id)!=null) {
            try{
                byte[] image = service.findProduct(id).getImage();
                return new ResponseEntity<>(image,HttpStatus.OK);
            }
            catch(Exception e){
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        else return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @DeleteMapping("/deleteProduct/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable int id){
        if (service.findProduct(id)!=null) {
            service.delete(id);
            return new ResponseEntity<>("Product Deleted Successfully",HttpStatus.OK);
        }
        else return new ResponseEntity<>("No Product Exists From that id",HttpStatus.NOT_FOUND);
    }

    @PutMapping("/updateProduct/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable int id, @RequestPart Product product, @RequestPart MultipartFile image){
        if (service.findProduct(id)!=null) {
            try {
                return new ResponseEntity<>(service.addProduct(product,image),HttpStatus.OK);
            } catch (IOException e) {
                return new ResponseEntity<>("product Not Updated",HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }else return new ResponseEntity<>("No Product Exists From that id",HttpStatus.NOT_FOUND);
    }
    @GetMapping("products/search")
    public ResponseEntity<?> searchProduct(@RequestParam String name){
        if (name.length()>3) {
            return new ResponseEntity<>(service.searchProduct(name),HttpStatus.OK);
        }else return new ResponseEntity<>("product not found",HttpStatus.NOT_FOUND);
    }
}
