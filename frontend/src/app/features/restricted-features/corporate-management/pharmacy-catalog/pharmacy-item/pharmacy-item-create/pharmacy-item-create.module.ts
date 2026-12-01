import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatDialogModule } from "@angular/material/dialog";
import { RouterModule } from "@angular/router";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { BasePricingComponent } from "../../../base-pricing/base-pricing.component";

import { BasicInfoComponent } from "./basic-info/basic-info.component";
import { DrugControlComponent } from "./drug-control/drug-control.component";
import { DrugGroupComponent } from "./drug-group/drug-group.component";
import { MaximumDosageComponent } from "./maximum-dosage/maximum-dosage.component";
import { MedicalConditionComponent } from "./medical-condition/medical-condition.component";
import { PharmacyItemCreateLayoutComponent } from "./pharmacy-item-create-layout/pharmacy-item-create-layout.component";
import { PharmacyAuthorizedPatientAddComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-patient-add/pharmacy-authorized-patient-add.component";
import { PharmacyAuthorizedPatientListComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-patient-list/pharmacy-authorized-patient-list.component";
import { PharmacyAuthorizedUserAddComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-user-add/pharmacy-authorized-user-add.component";
import { PharmacyAuthorizedUserListComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-user-list/pharmacy-authorized-user-list.component";
import { PharmacyItemPermissionControlComponent } from "./pharmacy-item-permission-control/pharmacy-item-permission-control.component";
import { PharmacyItemPricingComponent } from "./pharmacy-item-pricing/pharmacy-item-pricing.component";
import { IpdPrescriptionTemplateComponent } from "./prescription-template/ipd-prescription-template/ipd-prescription-template.component";
import { OpdPrescriptionTemplateComponent } from "./prescription-template/opd-prescription-template/opd-prescription-template.component";
import { PrescriptionTemplateComponent } from "./prescription-template/prescription-template.component";
import { ConditionTemplateComponent } from "./prescription-template/prescription-template-form/condition-template/condition-template.component";
import { PrescriptionTemplateFormComponent } from "./prescription-template/prescription-template-form/prescription-template-form.component";
import { ReferenceItemComponent } from "./reference-item/reference-item.component";
import { PharmacyItemCreateComponent } from "./pharmacy-item-create.component";
import { PharmacyItemCreateRoutingModule } from "./pharmacy-item-create-routing.module";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";

@NgModule({
	declarations: [
		PharmacyItemCreateLayoutComponent,
		PharmacyItemCreateComponent,
		BasicInfoComponent,
		DrugControlComponent,
		DrugGroupComponent,
		MaximumDosageComponent,
		MedicalConditionComponent,
		PrescriptionTemplateComponent,
		IpdPrescriptionTemplateComponent,
		OpdPrescriptionTemplateComponent,
		PrescriptionTemplateFormComponent,
		ReferenceItemComponent,
		PharmacyItemPermissionControlComponent,
		PharmacyAuthorizedPatientAddComponent,
		PharmacyAuthorizedPatientListComponent,
		PharmacyAuthorizedUserAddComponent,
		PharmacyAuthorizedUserListComponent,
		PharmacyItemPricingComponent
	],
	imports: [
		CommonModule,
		RouterModule,
		PharmacyItemCreateRoutingModule,
		MatCardModule,
		MatDialogModule,
		ReactiveFormsModule,
		TranslocoModule,
		PopoverModule,
		TabLinksModule,
		ButtonComponent,
		IconComponent,
		PageLayoutsModule,
		PageModule,
		InnerSideMenuComponent,
		CardComponent,
		UpdateAtInfoV2Component,
		LoaderContentComponent,
		InputTextComponent,
		SelectComponent,
		ConditionTemplateComponent,
		ChipComponent,
		CascadeSelectComponent,
		GenericTableModule,
		InputSlideToggleComponent,
		CardInnerComponent,
		InputRadioComponent,
		InputTextareaComponent,
		TextInfoComponent,
		TextTitleComponent,
		BlockInfoDetailComponent,
		FileUploadV2Component,
		InputDateComponent,
		InputChipsComponent,
		ProgressStatusWrapperComponent,
		BlockInfoComponent,
		InputCheckboxComponent,
		DialogComponent,
		PageFiltersComponent,
		ChipStatusComponent,
		ChipSetComponent,
		IsEmptyPipe,
		BasePricingComponent
	],
	providers: [
    ConfirmationGuard,
		InventoryMasterInventoryItemWrapperServices,
    InventoryMasterInventoryItemHttpServices,
  ]
})
export class PharmacyItemCreateModule {}
