import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ImagePreviewComponent } from "@shared/components/feature/image-preview/image-preview.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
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
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { MedicalPackageItemRoutingModule } from './medical-package-item-routing.module';
import { BasePricingComponent } from '../../base-pricing/base-pricing.component';
import { BasePricingViewComponent } from '../../base-pricing-view/base-pricing-view.component';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { MedicalPackageListComponent } from './medical-package-list/medical-package-list.component';
import { MedicalPackageCreateComponent } from './medical-package-create/medical-package-create.component';
import { MedicalPackagePricingComponent } from './medical-package-pricing/medical-package-pricing.component';
import { ConfirmationGuard } from '@shared/guards/confirmation.guard';
import { MedicalPackageItemComponent } from './medical-package-item.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { CorpMedicalPackageItemHttpService } from '@shared/services/local-services/http/corp-medical-package-catalog-http.service';
import { CorpMedicalPackageItemWrapperService } from '@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service';
import { MedicalPackageCreateBaseInfoComponent } from '../shared/medical-package-create-base-info/medical-package-create-base-info.component';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { CorpCatalogMasterHttpService } from '@shared/services/local-services/http/corp-catalog-master-http.service';
import { CorpCatalogMasterWrapperService } from '@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service';
import { LabCatLogHttpService } from '@shared/services/local-services/http/corp-lab-catlog.service';
import { CropLabCatalogWrapperService } from '@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service';
import { CompanyHttpService } from '@shared/services/local-services/http/company-http.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { AppointmentHttpService } from '@shared/services/local-services/http/appointment-http.service';
import { AppointmentWrapperService } from '@shared/services/local-services/wrapper/appointment-wrapper.service';
import { CorpSupplyItemHttpService } from '@shared/services/local-services/http/corp-supply-item-http.service';
import { CorpSupplyItemWrapperService } from '@shared/services/local-services/wrapper/corp-supply-item-wrapper.service';
import { LabXRayService } from '@shared/services/local-services/http/lab-x-ray.service';
import { LabXRayWrapperService } from '@shared/services/local-services/wrapper/lab-x-ray-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { PatientOrderModule } from '../../../opd/opd-patient-info/patient-order/patient-order.module';
import { TextTitleComponent } from '@ui/text/text-title/text-title.component';
@NgModule({
  declarations: [
    MedicalPackageItemComponent,
    MedicalPackageListComponent, 
    MedicalPackageCreateComponent, 
    MedicalPackagePricingComponent,   
  ],
  providers: [
    PatientOrderHttpService,
		PatientOrderWrapperService,
		OpdHttpService,
		OpdWrapperService,
		StaffHttpService,
		StaffWrapperService,
		CorpCatalogMasterHttpService,
		CorpCatalogMasterWrapperService,
		LabCatLogHttpService,
		CropLabCatalogWrapperService,
		CompanyHttpService,
		CompanyWrapperService,
		AppointmentHttpService,
		AppointmentWrapperService,
		CorpSupplyItemHttpService,
		CorpSupplyItemWrapperService,
		LabXRayService,
		LabXRayWrapperService,
    HospitalWrapperService,
    HospitalHttpService,
    CorpMedicalPackageItemHttpService, 
    CorpMedicalPackageItemWrapperService,
    ConfirmationGuard,
  ],
  imports: [
    CommonModule,
    MedicalPackageItemRoutingModule,
    RouterLink,
		RouterLinkActive,
		TranslocoModule,
    PageModule,
		PageLayoutsModule,
		HeaderModule,
    PatientOrderModule,
    BreadcrumbV2Component,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
    BasePricingComponent,
    BasePricingViewComponent,
    InnerSideMenuComponent,
		GenericTableModule,
		ChipStatusComponent,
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
		BlockEmptyComponent,
    MedicalPackageCreateBaseInfoComponent,
    TextTitleComponent
  ]
})
export class MedicalPackageItemModule { }
