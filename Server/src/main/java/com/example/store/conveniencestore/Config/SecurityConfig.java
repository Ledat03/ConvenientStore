package com.example.store.conveniencestore.Config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.cors.CorsConfiguration;
import com.example.store.conveniencestore.Service.UserDetailsCustom;
import com.example.store.conveniencestore.Service.UserService;
import com.example.store.conveniencestore.Util.SecurityToken;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.nimbusds.jose.util.Base64;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

@Configuration
@EnableMethodSecurity(securedEnabled = true)
@EnableWebSecurity
public class SecurityConfig {

    private final UserService userService;
    private final EntryPointConfig entryPointConfig;

    public SecurityConfig(UserService userService , EntryPointConfig entryPointConfig) {
        this.userService = userService;
        this.entryPointConfig = entryPointConfig;
    }
    @Bean
    public SecureRandom secureRandom() {
        return new SecureRandom();
    }
    @Value("${store.jwt.base64-secret}")
    private String jwtPrivateKey;

    @Value("${store.jwt.access-token-validity-in-seconds}")
    private long jwtExpiredTime;

    @Bean
    public RestTemplate restTemplate(){
        return new RestTemplate();
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return new UserDetailsCustom(userService);
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(getSecretKey())
                .macAlgorithm(SecurityToken.JWT_ALGORITHM).build();
        return token -> {
            try {
                return decoder.decode(token);
            } catch (Exception e) {
                throw e;
            }
        };
    }

    @Bean
    public JwtEncoder jwtEncoder() {
        return new NimbusJwtEncoder(new ImmutableSecret<>(getSecretKey()));
    }

    public SecretKey getSecretKey() {
        byte[] keyBytes = Base64.from(jwtPrivateKey).decode();
        return new SecretKeySpec(keyBytes, 0, keyBytes.length, SecurityToken.JWT_ALGORITHM.getName());
    }

    @Bean
    @Order(1)
    public SecurityFilterChain publicFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher(
                        "/",
                        "/api/check/**",
                        "/product/view/**",
                        "/variant/view/**",
                        "/main/",
                        "/api/check/forgot",
                        "/api/check/verify/forgot",
                        "/api/check/update-password",
                        "/brand/view",
                        "/promotion/view",
                        "/api/check/logout/**",
                        "/order/vnpay_jsp/vnpay_return",
                        "/api/check/login",
                        "/api/check/signup",
                        "/api/chatbot/message",
                        "/product/all_products"
                )
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .cors(cors -> cors.configurationSource(request -> {
                    CorsConfiguration config = new CorsConfiguration();
                    config.setAllowedOrigins(List.of("http://localhost:3000","https://base-store-vn.vercel.app"));
                    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
                    config.setAllowCredentials(true);
                    config.addAllowedHeader("*");
                    config.addExposedHeader("Set-Cookie");
                    return config;
                }))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain jwtFilterChain(HttpSecurity http,JwtAuthenticationConverter jwtAuthenticationConverter) throws Exception {
     http
                .securityMatcher("/**")
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/user/create").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/user/update/admin").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET,"/user/view/admin", "/user/filter").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/user/delete/**").hasRole("ADMIN")
                        .requestMatchers(
                                "/variant/add",
                                "/variant/update",
                                "/variant/delete/**",
                                "/order/delete",
                                "/order/filter",
                                "/order/view/management",
                                "/order/update/delivery",
                                "/order/update/payment",
                                "/import/**",
                                "/brand/**",
                                "/product/add",
                                "/product/update",
                                "/product/delete/**",
                                "/promotion/add",
                                "/promotion/update",
                                "/promotion/delete").hasAnyRole("ADMIN","EMPLOYEE")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth2 ->
                        oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                                .authenticationEntryPoint(entryPointConfig)
                )
                .cors(cors -> cors.configurationSource(request -> {
                    CorsConfiguration config = new CorsConfiguration();
                    config.setAllowedOrigins(List.of("http://localhost:3000","https://base-store-vn.vercel.app"));
                    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
                    config.setAllowCredentials(true);
                    config.addAllowedHeader("*");
                    config.addExposedHeader("Set-Cookie");
                    return config;
                }))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }
    @Bean
    JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter jwtAuthenticationConverter = new JwtAuthenticationConverter();
        jwtAuthenticationConverter.setJwtGrantedAuthoritiesConverter(jwt -> {
            String role = jwt.getClaim("role");
            if(role == null || role.isBlank()){
                return List.of();
            }
            String authorities = "ROLE_" + role.strip().toUpperCase(Locale.ROOT);
            return List.of(new SimpleGrantedAuthority(authorities));
        });
        return jwtAuthenticationConverter;
    }
}
