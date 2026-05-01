"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MashupModule = void 0;
const common_1 = require("@nestjs/common");
const mashup_controller_1 = require("./mashup.controller");
const mashup_service_1 = require("./mashup.service");
let MashupModule = class MashupModule {
};
exports.MashupModule = MashupModule;
exports.MashupModule = MashupModule = __decorate([
    (0, common_1.Module)({
        controllers: [mashup_controller_1.MashupController],
        providers: [mashup_service_1.MashupService]
    })
], MashupModule);
//# sourceMappingURL=mashup.module.js.map