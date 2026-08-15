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
// (backend/socket/socketHandler.js). Frontend connects via STOMP-over-SockJS
// instead of socket.io-client — see SocketContext.js rewrite on the frontend side.
//
// Topic layout (Phase 1 — more will be added alongside Phase 2 work):
//   /topic/iot     -> live traffic sensor readings   (replaces 'iot_data' socket.io event)
//   /topic/buses   -> live bus GPS updates            (replaces 'bus_location_update')
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtUtil jwtUtil;

    public WebSocketConfig(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("http://localhost:3000")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }

    // SecurityConfig permits the raw handshake at /ws/**, but we still need to verify
    // the user's JWT before letting the STOMP session proceed — otherwise anyone could
    // open a socket and read live traffic/bus data without ever logging in.
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public org.springframework.messaging.Message<?> preSend(
                    org.springframework.messaging.Message<?> message, MessageChannel channel) {

                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

                if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    String token = (authHeader != null && authHeader.startsWith("Bearer "))
                            ? authHeader.substring(7) : null;

                    if (token == null || !jwtUtil.validateAccessToken(token)) {
                        throw new org.springframework.messaging.simp.stomp.StompConversionException(
                                "Invalid or missing token on WebSocket CONNECT");
                    }

                    Long userId = jwtUtil.extractUserId(token);
                    accessor.setUser(new UsernamePasswordAuthenticationToken(
                            String.valueOf(userId), null, List.of(new SimpleGrantedAuthority("ROLE_USER"))));
                }
                return message;
            }
        });
    }
}