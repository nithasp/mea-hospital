import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PatientLoginRoutingModule } from "./patient-login-routing.module";
import { PatientLoginLayoutComponent } from "./patient-login-layout/patient-login-layout.component";
import { LoginComponent } from "./login/login.component";
import { TranslocoModule } from "@jsverse/transloco";
import { QrScannerComponent } from "../../../ui/qr-scanner/qr-scanner.component";
import { InputTextComponent } from "../../../ui/controls/input-text/input-text.component";
import { ButtonComponent } from "../../../ui/button/button.component";
import { IconComponent } from "../../../ui/icon/icon.component";
import { LoginViewComponent } from "./login-view/login-view.component";
import { TextInfoComponent } from "../../../ui/text/text-info/text-info.component";
import { IsEmptyPipe } from "../../../shared/pipes/is-empty.pipe";
import { ConsentViewComponent } from "./consent-view/consent-view.component";
import { InputCheckboxComponent } from "../../../ui/controls/input-checkbox/input-checkbox.component";
import { PatientLoginWrapperService } from "@shared/services/local-services/wrapper/patient-login-wrapper.service";
import { PatientLoginHttpService } from "@shared/services/local-services/http/patient-login-http.service";
import { FormatDateTimePipe } from "../../../shared/pipes/format-date-time.pipe";

@NgModule({
	declarations: [PatientLoginLayoutComponent, LoginComponent, LoginViewComponent, ConsentViewComponent],
	imports: [
		CommonModule,
		PatientLoginRoutingModule,
		TranslocoModule,
		QrScannerComponent,
		InputTextComponent,
		ButtonComponent,
		IconComponent,
		TextInfoComponent,
		IsEmptyPipe,
		InputCheckboxComponent,
		FormatDateTimePipe
	],
	providers: [PatientLoginWrapperService, PatientLoginHttpService]
})
export class PatientLoginModule {}
