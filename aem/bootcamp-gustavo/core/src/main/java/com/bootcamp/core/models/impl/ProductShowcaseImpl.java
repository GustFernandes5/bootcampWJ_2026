package com.bootcamp.core.models.impl;

import com.bootcamp.core.models.ProductShowcase;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.annotation.PostConstruct;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

@Model(
    adaptables = {SlingHttpServletRequest.class, Resource.class},
    adapters = ProductShowcase.class,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class ProductShowcaseImpl implements ProductShowcase {

    private static final Logger LOG = LoggerFactory.getLogger(ProductShowcaseImpl.class);

    @ValueMapValue
    private String apiUrl;

    @ValueMapValue
    private String sectionTitle;

    @ValueMapValue
    private boolean showHighlightsOnly;

    private List<Product> products = new ArrayList<>();

    @PostConstruct
    protected void init() {
        if (apiUrl == null || apiUrl.isEmpty()) {
            LOG.warn("API URL nao configurada para ProductShowcase");
            return;
        }
        try {
            String jsonResponse = fetchFromApi(apiUrl);
            parseProducts(jsonResponse);
        } catch (Exception e) {
            LOG.error("Erro ao buscar produtos da API Commerce: {}", e.getMessage(), e);
        }
    }

    private String fetchFromApi(String apiUrl) throws Exception {
        URL url = new URL(apiUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        conn.setRequestProperty("Accept", "application/json");
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(5000);

        StringBuilder response = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(conn.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                response.append(line);
            }
        }
        return response.toString();
    }

    private void parseProducts(String json) {
        Gson gson = new Gson();
        JsonArray array = gson.fromJson(json, JsonArray.class);
        for (JsonElement el : array) {
            JsonObject obj = el.getAsJsonObject();
            ProductImpl p = new ProductImpl(obj);
            if (showHighlightsOnly && !p.isHighlight()) continue;
            products.add(p);
        }
    }

    @Override
    public String getSectionTitle() {
        return sectionTitle != null ? sectionTitle : "Produtos em Destaque";
    }

    @Override
    public List<Product> getProducts() {
        return products;
    }

    @Override
    public boolean isEmpty() {
        return products == null || products.isEmpty();
    }

    private static class ProductImpl implements Product {
        private final String sku;
        private final String name;
        private final double price;
        private final String type;
        private final String description;
        private final boolean highlight;
        private final String techStack;
        private final String imageUrl;

        ProductImpl(JsonObject obj) {
            this.sku         = getString(obj, "sku");
            this.name        = getString(obj, "name");
            this.price       = (obj.has("price") && !obj.get("price").isJsonNull()) ? obj.get("price").getAsDouble() : 0.0;
            this.type        = getString(obj, "type");
            this.description = getString(obj, "description");
            this.highlight   = obj.has("bootcamp_highlight") && obj.get("bootcamp_highlight").getAsString().equals("1");
            this.techStack   = getString(obj, "tech_stack");
            this.imageUrl    = getString(obj, "image_url");
        }

        private String getString(JsonObject obj, String key) {
            return obj.has(key) ? obj.get(key).getAsString() : "";
        }

        @Override public String getSku()            { return sku; }
        @Override public String getName()           { return name; }
        @Override public double getPrice()          { return price; }
        @Override public String getFormattedPrice() { return String.format("R$ %.2f", price); }
        @Override public String getType()           { return type; }
        @Override public String getDescription()    { return description; }
        @Override public boolean isHighlight()      { return highlight; }
        @Override public String getTechStack()      { return techStack; }
        @Override public String getImageUrl()       { return imageUrl; }
    }
}