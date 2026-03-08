package com.rimventes.config;

import com.rimventes.security.CustomUserDetailsService;
import com.rimventes.security.JwtAuthenticationFilter;
import com.rimventes.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    private final CustomUserDetailsService customUserDetailsService;
    private final JwtTokenProvider tokenProvider;

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter(tokenProvider, customUserDetailsService);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    @Override
    public AuthenticationManager authenticationManagerBean() throws Exception {
        return super.authenticationManagerBean();
    }

    @Override
    protected void configure(AuthenticationManagerBuilder auth) throws Exception {
        auth.userDetailsService(customUserDetailsService)
                .passwordEncoder(passwordEncoder());
    }

    
    @Override
protected void configure(HttpSecurity http) throws Exception {
    http
        .cors().and()
        .csrf().disable()
        .sessionManagement()
            .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .and()
        .authorizeRequests()

          
            .antMatchers("/error").permitAll()
            .antMatchers("/api/auth/**").permitAll()
            .antMatchers("/swagger-ui/**", "/api-docs/**", "/swagger-ui.html").permitAll()

           
            .antMatchers(HttpMethod.GET, "/api/products/**").permitAll()
            .antMatchers(HttpMethod.POST, "/api/products/**").hasRole("ADMIN")
            .antMatchers(HttpMethod.PUT, "/api/products/**").hasRole("ADMIN")
            .antMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("ADMIN")

           
            .antMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
            .antMatchers(HttpMethod.POST, "/api/categories/**").hasRole("ADMIN")
            .antMatchers(HttpMethod.PUT, "/api/categories/**").hasRole("ADMIN")
            .antMatchers(HttpMethod.DELETE, "/api/categories/**").hasRole("ADMIN")

            
            .antMatchers("/api/orders/all").hasRole("ADMIN")
            .antMatchers("/api/orders/**/status").hasRole("ADMIN")
            
            .antMatchers("/api/wallet/**").authenticated()
            .antMatchers("/api/cart/**").authenticated()
            .antMatchers("/api/cards/**").authenticated()
            .antMatchers("/api/orders/**").authenticated()
  
            .antMatchers("/error").permitAll()
.antMatchers("/uploads/**").permitAll()

            
            .anyRequest().authenticated();

    http.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
}
}