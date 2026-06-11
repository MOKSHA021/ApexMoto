package com.apexmoto.config;

import com.apexmoto.security.JwtAuthenticationEntryPoint;
import com.apexmoto.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

/**
 * Spring Security configuration for stateless JWT authentication.
 *
 * Public endpoints:
 *   - POST /api/v1/auth/** (login, register)
 *   - GET  /api/v1/motorcycles/** (browse bikes)
 *   - GET  /api/v1/motorcycles/{id}/prices (price history)
 *   - GET  /api/v1/motorcycles/{id}/specs (tech specs)
 *
 * Protected endpoints:
 *   - /api/v1/garage/** (add/remove from personal garage)
 *   - /api/v1/users/** (profile management)
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final CorsConfigurationSource corsConfigurationSource;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Enable CORS with our CorsConfig bean
                .cors(cors -> cors.configurationSource(corsConfigurationSource))

                // Disable CSRF — stateless JWT doesn't need it
                .csrf(AbstractHttpConfigurer::disable)

                // Stateless session management
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Custom 401 handler
                .exceptionHandling(exception ->
                        exception.authenticationEntryPoint(jwtAuthenticationEntryPoint))

                // Authorization rules
                .authorizeHttpRequests(auth -> auth
                        // Public — Auth endpoints
                        .requestMatchers("/api/v1/auth/**").permitAll()

                        // Public — Browse motorcycles (read-only)
                        .requestMatchers(HttpMethod.GET, "/api/v1/motorcycles/**").permitAll()

                        // Public — Health check & actuator
                        .requestMatchers("/actuator/**", "/health").permitAll()

                        // Protected — Garage operations require authentication
                        .requestMatchers("/api/v1/garage/**").authenticated()

                        // Protected — User profile
                        .requestMatchers("/api/v1/users/**").authenticated()

                        // Everything else requires authentication
                        .anyRequest().authenticated()
                )

                // Insert JWT filter before UsernamePasswordAuthenticationFilter
                .addFilterBefore(jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
}
