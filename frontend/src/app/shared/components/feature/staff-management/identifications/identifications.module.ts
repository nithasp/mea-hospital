import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterLink } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { StaffWrapperComponent } from "@shared/components/feature/staff-management/staff-wrapper/staff-wrapper.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { IdentificationBlockComponent } from "./identification-block/identification-block.component";
import { IdentificationCardComponent } from "./identification-block/identification-card/identification-card.component";
import { IdentificationFormComponent } from "./identification-block/identification-form/identification-form.component";
import { IdentificationFormModalComponent } from "./identification-block/identification-form-modal/identification-form-modal.component";
import { IdentificationInfoComponent } from "./identification-info/identification-info.component";
import { IdentificationInfoViewComponent } from "./identification-info-view/identification-info-view.component";
import { RegistrationBlockComponent } from "./registration-block/registration-block.component";
import { RegistrationCardComponent } from "./registration-block/registration-card/registration-card.component";
import { RegistrationFormComponent } from "./registration-block/registration-form/registration-form.component";
import { RegistrationFormModalComponent } from "./registration-block/registration-form-modal/registration-form-modal.component";

@NgModule({
	declarations: [
		IdentificationBlockComponent,
		RegistrationBlockComponent,
		IdentificationInfoComponent,
		IdentificationInfoViewComponent,
		IdentificationFormComponent,
		IdentificationFormModalComponent,
		RegistrationCardComponent,
		RegistrationFormComponent,
		RegistrationFormModalComponent,
		IdentificationCardComponent
	],
	imports: [
		CommonModule,
		ButtonComponent,
		CardComponent,
		HeaderModule,
		IconComponent,
		LoaderContentComponent,
		PageLayoutsModule,
		PageModule,
		RouterLink,
		StepperComponent,
		TranslocoModule,
		BlockInfoComponent,
		TabLinksModule,
		BlockInfoDetailComponent,
		CommonDatePipe,
		IsEmptyPipe,
		MatMenuModule,
		ReactiveFormsModule,
		FileUploadComponent,
		MatDialogModule,
		InputTextComponent,
		TextInfoComponent,
		InputDateComponent,
		TextTitleComponent,
		ModalComponent,
		AttachmentViewComponent,
		EntityUpdatedAtInfoComponent,
		BreadcrumbComponent,
		ProgressStatusWrapperComponent,
		FormActionWrapperComponent,
		MasterSelectComponent,
		StaffWrapperComponent,
		TableBaseComponent,
		MatTooltipModule
	]
})
export class IdentificationsModule {}
