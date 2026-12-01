import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { RouterLink } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { QualificationBlockComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-block.component";
import { QualificationCardComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-card/qualification-card.component";
import { QualificationFormComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form/qualification-form.component";
import { QualificationFormModalComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form-modal/qualification-form-modal.component";
import { QualificationInfoComponent } from "@shared/components/feature/staff-management/qualifications/qualification-info/qualification-info.component";
import { QualificationInfoViewComponent } from "@shared/components/feature/staff-management/qualifications/qualification-info-view/qualification-info-view.component";
import { StaffWrapperComponent } from "@shared/components/feature/staff-management/staff-wrapper/staff-wrapper.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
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
import { InputYearComponent } from "@ui/controls/input-year/input-year.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { CertificateBlockComponent } from "./certificate-block/certificate-block.component";
import { CertificateCardComponent } from "./certificate-block/certificate-card/certificate-card.component";
import { CertificateFormComponent } from "./certificate-block/certificate-form/certificate-form.component";
import { CertificateFormModalComponent } from "./certificate-block/certificate-form-modal/certificate-form-modal.component";

@NgModule({
	declarations: [
		QualificationBlockComponent,
		QualificationCardComponent,
		QualificationFormComponent,
		QualificationFormModalComponent,
		QualificationInfoComponent,
		QualificationInfoViewComponent,
		CertificateBlockComponent,
		CertificateCardComponent,
		CertificateFormComponent,
		CertificateFormModalComponent
	],
	exports: [QualificationCardComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		BlockInfoDetailComponent,
		MatMenuModule,
		IsEmptyPipe,
		CommonDatePipe,
		ReactiveFormsModule,
		MatDialogModule,
		HeaderModule,
		PageLayoutsModule,
		StepperComponent,
		PageModule,
		CardComponent,
		RouterLink,
		TabLinksModule,
		FileUploadComponent,
		TableBaseComponent,
		InputTextComponent,
		InputDateComponent,
		InputYearComponent,
		ModalComponent,
		AttachmentViewComponent,
		EntityUpdatedAtInfoComponent,
		AttachmentViewComponent,
		BreadcrumbComponent,
		ProgressStatusWrapperComponent,
		FormActionWrapperComponent,
		StaffWrapperComponent
	]
})
export class QualificationsModule {}
