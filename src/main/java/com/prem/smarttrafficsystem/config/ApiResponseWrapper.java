package com.prem.smarttrafficsystem.config;

import com.prem.smarttrafficsystem.exception.ErrorResponse;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

// Wraps every controller response in { success: true, data: <original body> },
// matching the original Express app's consistent response shape — so every
// frontend Context.js file that reads response.data.data works correctly
// against our API without needing any frontend changes.
@ControllerAdvice
public class ApiResponseWrapper implements ResponseBodyAdvice<Object> {

    @Override
    public boolean supports(MethodParameter returnType, Class<? extends HttpMessageConverter<?>> converterType) {
        // Skip AuthController entirely — its responses (accessToken, user, etc.)
        // were already built to match the frontend's expected shape directly,
        // without a data wrapper, so wrapping them again would break login.
        return !returnType.getDeclaringClass().getSimpleName().equals("AuthController");
    }

    @Override
    public Object beforeBodyWrite(Object body, MethodParameter returnType, MediaType selectedContentType,
                                  Class<? extends HttpMessageConverter<?>> selectedConverterType,
                                  ServerHttpRequest request, ServerHttpResponse response) {
        // Error responses already carry their own success:false shape — never double-wrap those.
        if (body instanceof ErrorResponse) {
            return body;
        }
        Map<String, Object> wrapped = new LinkedHashMap<>();
        wrapped.put("success", true);
        wrapped.put("data", body);
        return wrapped;
    }
}