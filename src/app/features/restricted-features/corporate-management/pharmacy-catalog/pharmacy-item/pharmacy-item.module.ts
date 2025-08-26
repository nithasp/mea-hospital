import { StaffHttpService } from "src/app/shared/services/local-services/http/staff-http.service";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ImagePreviewComponent } from "@shared/components/feature/image-preview/image-preview.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { CorpPharmacyItemHttpService } from "@shared/services/local-services/http/corp-pharmacy-item-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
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
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { BasePricingComponent } from "../../base-pricing/base-pricing.component";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";

import { ConditionTemplateComponent } from "./pharmacy-item-create/prescription-template/prescription-template-form/condition-template/condition-template.component";
import { PharmacyItemDuplicateFormComponent } from "./pharmacy-item-duplicate-form/pharmacy-item-duplicate-form.component";
import { PharmacyItemListComponent } from "./pharmacy-item-list/pharmacy-item-list.component";
import { FilterComboHelper } from "./pharmacy-item-list/pharmacy-item-list-filter-combo.helper";
import { PharmacyImageQrViewComponent } from "./pharmacy-item-view/pharmacy-image-qr-view/pharmacy-image-qr-view.component";
import { PharmacyItemViewComponent } from "./pharmacy-item-view/pharmacy-item-view.component";
import { PharmacyViewBasicComponent } from "./pharmacy-view-basic/pharmacy-view-basic.component";
import { FilePreviewModalComponent } from "./pharmacy-view-drug-control/file-preview-modal/file-preview-modal.component";
import { PharmacyViewDrugControlComponent } from "./pharmacy-view-drug-control/pharmacy-view-drug-control.component";
import { PharmacyViewDrugGroupComponent } from "./pharmacy-view-drug-group/pharmacy-view-drug-group.component";
import { PharmacyViewMaximumDosageComponent } from "./pharmacy-view-maximum-dosage/pharmacy-view-maximum-dosage.component";
import { PharmacyViewMedicalConditionComponent } from "./pharmacy-view-medical-condition/pharmacy-view-medical-condition.component";
import { PharmacyViewIPDPrescriptionComponent } from "./pharmacy-view-prescription/pharmacy-view-ipdprescription/pharmacy-view-ipdprescription.component";
import { PharmacyViewOPDPrescriptionComponent } from "./pharmacy-view-prescription/pharmacy-view-opdprescription/pharmacy-view-opdprescription.component";
import { PharmacyViewPrescriptionComponent } from "./pharmacy-view-prescription/pharmacy-view-prescription.component";
import { PharmacyViewReferenceComponent } from "./pharmacy-view-reference/pharmacy-view-reference.component";
import { PharmacyItemComponent } from "./pharmacy-item.component";
import { PharmacyItemRoutingModule } from "./pharmacy-item-routing.module";

@NgModule({
	declarations: [
		PharmacyItemComponent,
		PharmacyItemListComponent,
		PharmacyItemDuplicateFormComponent,
		PharmacyItemViewComponent,
		PharmacyViewPrescriptionComponent,
		FilePreviewModalComponent,
		PharmacyImageQrViewComponent
	],
	providers: [
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService,
		CorpPharmacyItemWrapperService,
		CorpPharmacyItemHttpService,
    CorpPharmacyItemWrapperService,
    CorpPharmacyItemHttpService,
		CorpCatalogMasterWrapperService,
		CorpCatalogMasterHttpService,
		LabCatLogHttpService,
		CropLabCatalogWrapperService,
		FilterComboHelper,
		StaffWrapperService,
		StaffHttpService,
		DepartmentWrapperService,
		DepartmentHttpService,
		HospitalHttpService,
		ClinicHttpService,
		PatientWrapperService,
		PatientHttpService
	],
	imports: [
		CommonModule,
		PharmacyItemRoutingModule,
		RouterLink,
		RouterLinkActive,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbComponent,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ChipStatusComponent,
    BasePricingViewComponent,
		MatMenuModule,
		PageFiltersCompactComponent,
		LoaderContentComponent,
		MatDialogModule,
		ModalComponent,
		DialogComponent,
		ReactiveFormsModule,
		MatRadioModule,
		InputRadioComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		AvatarComponent,
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		BtnCheckboxFilterComponent,
		BtnDateFilterComponent,
		MatCardModule,
		CardInnerComponent,
		InputTextareaComponent,
		InputChipsComponent,
		InputDateComponent,
		AccordionModule,
		BlockInfoDetailComponent,
		AttachmentViewComponent,
		ProgressStatusWrapperComponent,
		TextTitleComponent,
		FileUploadV2Component,
		PharmacyViewBasicComponent,
		PharmacyViewDrugControlComponent,
		PharmacyViewDrugGroupComponent,
		PharmacyViewMaximumDosageComponent,
		PharmacyViewMedicalConditionComponent,
		PharmacyViewReferenceComponent,
		CascadeSelectComponent,
		ChipComponent,
		MatTooltipModule,
		PharmacyViewOPDPrescriptionComponent,
		PharmacyViewIPDPrescriptionComponent,
		FileUploadGalleryComponent,
		FiltersComboComponent,
		ImagePreviewComponent,
		ConditionTemplateComponent,
		InnerSideMenuComponent,
		TabLinksModule,
		BasePricingComponent
	]
})
export class PharmacyItemModule {}
