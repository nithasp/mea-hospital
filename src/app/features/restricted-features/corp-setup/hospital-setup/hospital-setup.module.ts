import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
// import { AppTabsComponent } from '@ui/app-tabs/app-tabs.component';
import { MatTabsModule } from "@angular/material/tabs";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { BuildingViewModule } from "@shared/components/feature/building-view/building-view.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { DepartmentSpecialityBlockModule } from "@shared/components/feature/department-speciality-block/department-speciality-block.module";
import { DepartmentViewModule } from "@shared/components/feature/department-view/department-view.module";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { DepartmentSpecialityHttpService } from "@shared/services/local-services/http/department-speciality-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AddHospitalComponent } from "./add-hospital/add-hospital.component";
import { HospitalBasicInfoFormComponent } from "./hospital-basic-info-form/hospital-basic-info-form.component";
import { HospitalInfoComponent } from "./hospital-info/hospital-info.component";
import { HospitalInfoModalComponent } from "./hospital-info/hospital-info-modal/hospital-info-modal.component";
import { HospitalWrapperComponent } from "./hospital-wrapper/hospital-wrapper.component";
import { HospitalListComponent } from "./hospital-list.component";
import { HospitalSetupRoutingModule } from "./hospital-setup-routing.module";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoChargeModalComponent } from "./hospital-info/auto-charge-modal/auto-charge-modal.component";
import { HospitalAutoChargeFormComponent } from "./hospital-auto-charge-form/hospital-auto-charge-form.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";

@NgModule({
	declarations: [
		HospitalListComponent,
		AddHospitalComponent,
		HospitalBasicInfoFormComponent,
		HospitalInfoComponent,
		HospitalInfoModalComponent,
		HospitalWrapperComponent,
    AutoChargeModalComponent,
    HospitalAutoChargeFormComponent,
	],
	imports: [
    CommonModule,
    HospitalSetupRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
    HeaderModule,
    SubHeaderComponent,
    ButtonComponent,
    PageModule,
    ErrorHandlerComponent,
    GenericTableModule,
    CardComponent,
    BlockInfoComponent,
    ImgCropperModule,
    TextInfoComponent,
    IsEmptyPipe,
    InputTextComponent,
    InputTextareaComponent,
    InputDateComponent,
    ContactPersonBlockModule,
    AddressBlockModule,
    MatTabsModule,
    ChipSetComponent,
    LoaderContentComponent,
    IconComponent,
    CommonDatePipe,
    MatDialogModule,
    ReactiveFormsModule,
    BuildingViewModule,
    DepartmentViewModule,
    TabLinksModule,
    // AppTabsComponent
    PageFiltersComponent,
    TableBaseComponent,
    DepartmentSpecialityBlockModule,
    CommonDateTimePipe,
    BreadcrumbComponent,
    ModalComponent,
    EntityUpdatedAtInfoComponent,
    MasterSelectComponent,
    InputTelComponent,
    InputCheckboxComponent,
    SelectComponent,
    CardInnerComponent,
    InputSlideToggleComponent,
    ChipStatusComponent,
    PricePipe,
    FormatDateTimePipe
],
	providers: [
		HospitalWrapperService,
		HospitalHttpService,
		DepartmentSpecialityWrapperService,
		DepartmentSpecialityHttpService,
		CompanyWrapperService,
		CompanyHttpService
	]
})
export class HospitalSetupModule {}
