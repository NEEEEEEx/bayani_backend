"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleSignInDto = exports.GoogleSignInSchema = exports.LogoutDto = exports.LogoutSchema = exports.RefreshDto = exports.RefreshSchema = exports.LoginDto = exports.LoginSchema = exports.RegisterDto = exports.RegisterSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const zod_1 = require("zod");
exports.RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    name: zod_1.z.string().min(2),
});
class RegisterDto extends (0, nestjs_zod_1.createZodDto)(exports.RegisterSchema) {
}
exports.RegisterDto = RegisterDto;
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
class LoginDto extends (0, nestjs_zod_1.createZodDto)(exports.LoginSchema) {
}
exports.LoginDto = LoginDto;
exports.RefreshSchema = zod_1.z.object({
    refreshToken: zod_1.z.string(),
});
class RefreshDto extends (0, nestjs_zod_1.createZodDto)(exports.RefreshSchema) {
}
exports.RefreshDto = RefreshDto;
exports.LogoutSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().optional(),
});
class LogoutDto extends (0, nestjs_zod_1.createZodDto)(exports.LogoutSchema) {
}
exports.LogoutDto = LogoutDto;
exports.GoogleSignInSchema = zod_1.z.object({
    idToken: zod_1.z.string(),
});
class GoogleSignInDto extends (0, nestjs_zod_1.createZodDto)(exports.GoogleSignInSchema) {
}
exports.GoogleSignInDto = GoogleSignInDto;
//# sourceMappingURL=auth.schemas.js.map