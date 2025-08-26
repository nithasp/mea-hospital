import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { RouterLink } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { RelationContactPersonBlockModule } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-block.module";
import { StaffBasicInfoComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info/staff-basic-info.component";
import { StaffBasicInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-form/staff-basic-info-form.component";
import { StaffAddressFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-address-form-modal/staff-address-form-modal.component";
import { StaffBasicInfoFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-basic-info-form-modal/staff-basic-info-form-modal.component";
import { StaffBasicInfoViewComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-basic-info-view.component";
import { StaffContactInfoFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-contact-info-form-modal/staff-contact-info-form-modal.component";
import { StaffRelativeContactPersonFormModalComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-relative-contact-person-form-modal/staff-relative-contact-person-form-modal.component";
import { StaffContactInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-contact-info-form/staff-contact-info-form.component";
import { StaffWrapperComponent } from "@shared/components/feature/staff-management/staff-wrapper/staff-wrapper.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputFormattedComponent } from "@ui/controls/input-formatted/input-formatted.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { StaffContactInfoCardComponent } from "./staff-contact-info-form/staff-contact-info-card/staff-contact-info-card.component";
import { MatTooltipModule } from "@angular/material/tooltip";

@NgModule({
	declarations: [
		StaffBasicInfoComponent,
		StaffBasicInfoFormComponent,
		StaffBasicInfoViewComponent,
		StaffContactInfoFormComponent,
		StaffAddressFormModalComponent,
		StaffBasicInfoFormModalComponent,
		StaffContactInfoFormModalComponent,
		StaffRelativeContactPersonFormModalComponent,
		StaffContactInfoCardComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		IsEmptyPipe,
		StepperComponent,
		PageModule,
		CardComponent,
		BlockInfoComponent,
		AddressBlockModule,
		ButtonComponent,
		IconComponent,
		FileUploadComponent,
		TextInfoComponent,
		RouterLink,
		TabLinksModule,
		CommonDatePipe,
		LoaderContentComponent,
		MatDialogModule,
		PopoverModule,
		InputFormattedComponent,
		ChipSetComponent,
		BlockInfoDetailComponent,
		InputTextComponent,
		InputDateComponent,
		TextTitleComponent,
		InputTelComponent,
		ModalComponent,
		MatMenuModule,
		EntityUpdatedAtInfoComponent,
		AgeInfoComponent,
		BreadcrumbComponent,
		ProgressStatusWrapperComponent,
		FormActionWrapperComponent,
		MasterSelectComponent,
		RelationContactPersonBlockModule,
		PersonComponent,
		StaffWrapperComponent,
		AddressTranslationPipe,
		MatTooltipModule
	]
})
export class StaffBasicInfoModule {}
