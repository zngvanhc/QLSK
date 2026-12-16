package com.qlsk.service;

import com.qlsk.dto.AuthDtos.RegisterRequest;
import com.qlsk.entity.Role;
import com.qlsk.entity.User;
import com.qlsk.repository.RoleRepository;
import com.qlsk.repository.UserRepository;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    private final UserRepository userRepository = mock(UserRepository.class);
    private final RoleRepository roleRepository = mock(RoleRepository.class);
    private final PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
    private final AuthService authService = new AuthService(null, userRepository, roleRepository, passwordEncoder, null);

    @ParameterizedTest
    @CsvSource(value = {"ROLE_ATTENDEE, ROLE_ATTENDEE", "ROLE_ORGANIZER, ROLE_ORGANIZER", "NULL, ROLE_ATTENDEE"},
            nullValues = "NULL")
    void registersWithAllowedRoleOrAttendeeByDefault(String requestedRole, String expectedRole) {
        var request = new RegisterRequest("test-user", "password", "Test User", "user@example.com", null, requestedRole);
        when(roleRepository.findByName(expectedRole)).thenReturn(Optional.of(Role.builder().name(expectedRole).build()));
        when(passwordEncoder.encode(request.getPassword())).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

        assertEquals(expectedRole, authService.register(request).getRole());
    }

    @ParameterizedTest
    @ValueSource(strings = {"ROLE_ADMIN", "ROLE_UNKNOWN", ""})
    void rejectsDisallowedRegistrationRolesBeforeWriting(String requestedRole) {
        var request = new RegisterRequest("test-user", "password", "Test User", "user@example.com", null, requestedRole);

        assertThrows(IllegalArgumentException.class, () -> authService.register(request));
        verifyNoInteractions(userRepository, roleRepository);
    }
}
