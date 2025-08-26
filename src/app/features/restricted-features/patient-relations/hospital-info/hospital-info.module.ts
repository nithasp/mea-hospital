/* eslint-disable prettier/prettier */
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { RouterModule } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ImagePreviewV2Component } from "@shared/components/feature/image-preview-v2/image-preview.v2.component";
import { OnlyNumbersDirective } from "@shared/directives/only-numbers.directive";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

import { SharedModule } from "../core/shared/shared.module";

import { AboutUsComponent } from "./about-us/about-us.component";
import { ContactUsComponent } from "./contact-us/contact-us.component";
import { EmergencyNumberComponent } from "./emergency-number/emergency-number.component";
import { FaqComponent } from "./faq/faq.component";
import { HowToUseComponent } from "./how-to-use/how-to-use.component";
import { EditServiceComponent } from "./services/edit-service/edit-service.component";
import { ServicesComponent } from "./services/services.component";
import { HospitalInfoLayoutComponent } from "./template/hospital-info-layout/hospital-info-layout.component";
import { HospitalInfoComponent } from "./hospital-info.component";
import { HospitalInfoRoutingModule } from "./hospital-info-routing.module";

@NgModule({
	declarations: [
		HospitalInfoComponent,
		AboutUsComponent,
		FaqComponent,
		HowToUseComponent,
		EmergencyNumberComponent,
		ServicesComponent,
		EditServiceComponent,
		ContactUsComponent,
		HospitalInfoLayoutComponent,
		OnlyNumbersDirective
	],
	exports: [RouterModule, SharedModule, MatIconModule, MatProgressBarModule, MatFormFieldModule],
	imports: [
		HospitalInfoRoutingModule,
		CardComponent,
		BlockInfoComponent,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		PageModule,
		CommonModule,
		SharedModule,
		FormsModule,
		ReactiveFormsModule,
		InputTextComponent,
		SharedModule,
		MatIconModule,
		MatProgressBarModule,
		MatFormFieldModule,
		TranslocoModule,
		MatInputModule,
		InputTextareaComponent,
		InputTelComponent,
		ImagePreviewV2Component
	]
})
export class HospitalInfoModule {
}
