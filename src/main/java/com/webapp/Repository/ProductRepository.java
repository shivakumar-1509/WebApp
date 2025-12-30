package com.webapp.Repository;

import com.webapp.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    @Query("select p from Product p WHERE "+
    "LOWER(p.productName) LIKE LOWER(concat('%',:name,'%')) OR "+
    "(p.productDescription) LIKE LOWER(concat('%',:name,'%'))OR "+
    "(p.productCategory) LIKE LOWER(concat('%',:name,'%'))")
    List<Product> searchItem(String name);
}
