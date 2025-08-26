import { MedicalRecordManagementFormComponent } from "src/app/features/restricted-features/opd/medical-record-managment-form/medical-record-management-form.component";
import { MedicalRecordManagementFormRoutingModule } from "src/app/features/restricted-features/opd/medical-record-managment-form/medical-record-management-form-routing.module";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
@NgModule({
	declarations: [MedicalRecordManagementFormComponent],
	imports: [
		CommonModule,
		MedicalRecordManagementFormRoutingModule,
		InputRadioComponent,
		InputDateComponent,
		SelectComponent,
		InputTextareaComponent,
		InputTextComponent,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		PageModule,
		ButtonComponent,
		IconComponent,
		CardComponent
	]
})
export class MedicalRecordManagementFormModule {}
