import { CommonModule, NgOptimizedImage } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { QrCodeComponent } from "@ui/qr-code/qr-code.component";

import { CheckPatientComponent } from "./check-patient/check-patient.component";
import { GuideSlipPatientComponent } from "./guide-slip-patient/guide-slip-patient.component";
import { InformationPatientComponent } from "./information-patient/information-patient.component";
import { KioskMainComponent } from "./kiosk-main/kiosk-main.component";
import { NotFoundPatientComponent } from "./not-found-patient/not-found-patient.component";

@NgModule({
	declarations: [
		KioskMainComponent,
		CheckPatientComponent,
		NotFoundPatientComponent,
		InformationPatientComponent,
		GuideSlipPatientComponent
	],
	imports: [
		CommonModule,
		ButtonComponent,
		CardComponent,
		IconComponent,
		MatMenuModule,
		IsEmptyPipe,
		LoaderContentComponent,
		CommonTimePipe,
		QrCodeComponent,
		NgOptimizedImage,
		TranslocoModule
	]
})
export class KioskRegistrationModule {}
