package com.prem.smarttrafficsystem.config;

import com.prem.smarttrafficsystem.util.JwtUtil;

import org.springframework.context.annotation.Configuration;

import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.List;

// Real-time layer replacement for the original MERN app's Socket.IO server
// (backend/socket/socketHandler.js).
//
// Frontend connects using STOMP over SockJS.
//
// Topic layout:
// /topic/iot   -> Live traffic sensor readings
// /topic/buses -> Live bus GPS updates

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtUtil jwtUtil;

    public WebSocketConfig(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    // Register WebSocket endpoint
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {

        registry.addEndpoint("/ws")

                // Allow local React and deployed Vercel frontend
                .setAllowedOriginPatterns(
                        "http://localhost:3000",
                        "https://smart-traffic-system-eiqo0y3ty-prem-chandus-projects.vercel.app",
                        "https://smart-traffic-system-gamma.vercel.app"
                )

                .withSockJS();
    }

    // Configure message broker
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {

        registry.enableSimpleBroker("/topic");

        registry.setApplicationDestinationPrefixes("/app");
    }

    // Validate JWT when a STOMP client connects
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {

        registration.interceptors(new ChannelInterceptor() {

            @Override
            public org.springframework.messaging.Message<?> preSend(
                    org.springframework.messaging.Message<?> message,
                    MessageChannel channel
            ) {

                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(
                                message,
                                StompHeaderAccessor.class
                        );

                if (
                        accessor != null &&
                                StompCommand.CONNECT.equals(accessor.getCommand())
                ) {

                    String authHeader =
                            accessor.getFirstNativeHeader("Authorization");

                    String token =
                            (authHeader != null &&
                                    authHeader.startsWith("Bearer "))
                                    ? authHeader.substring(7)
                                    : null;

                    // Reject missing or invalid JWT
                    if (
                            token == null ||
                                    !jwtUtil.validateAccessToken(token)
                    ) {

                        throw new org.springframework.messaging.simp.stomp.StompConversionException(
                                "Invalid or missing token on WebSocket CONNECT"
                        );
                    }

                    // Extract authenticated user ID
                    Long userId = jwtUtil.extractUserId(token);

                    // Set authenticated user for STOMP session
                    accessor.setUser(
                            new UsernamePasswordAuthenticationToken(
                                    String.valueOf(userId),
                                    null,
                                    List.of(
                                            new SimpleGrantedAuthority("ROLE_USER")
                                    )
                            )
                    );
                }

                return message;
            }
        });
    }
}