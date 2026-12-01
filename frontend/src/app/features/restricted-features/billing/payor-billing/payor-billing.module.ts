import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PayorBillingRoutingModule } from "./payor-billing-routing.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageModule } from "@layout/page/page.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PayorBillingComponent } from "./payor-billing.component";
import { InvoiceGeneratedListComponent } from "./invoice-generated-list/invoice-generated-list.component";
import { ErrorHandlerComponent } from "../../../../shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "../../../../ui/cards/card/card.component";
import { InputDateRangeComponent } from "../../../../ui/controls/input-date-range/input-date-range.component";
import { SelectComponent } from "../../../../ui/controls/select/select.component";
import { ButtonComponent } from "../../../../ui/button/button.component";
import { GenericTableModule } from "../../../../ui/tables/generic-table/generic-table.module";
import { ChipSetComponent } from "../../../../ui/chips/chip-set/chip-set.component";
import { BlockInfoComponent } from "../../../../ui/blocks/block-info/block-info.component";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { OpdBillingHttpService } from "@shared/services/local-services/http/opd-billing-http.service";
import { OpdBillingWrapperService } from "@shared/services/local-services/wrapper/opd-billing-wrapper.service";
import { SharedModule } from "../../patient-relations/core/shared/shared.module";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";

@NgModule({
	declarations: [PayorBillingComponent, InvoiceGeneratedListComponent],
	imports: [
    CommonModule,
    PayorBillingRoutingModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    PageModule,
    TabLinksModule,
    TranslocoModule,
    ErrorHandlerComponent,
    CardComponent,
    InputDateRangeComponent,
    SelectComponent,
    ButtonComponent,
    GenericTableModule,
    ChipSetComponent,
    BlockInfoComponent,
    SharedModule
],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		{
			provide: BillingDataWrapperService,
			useClass: OpdBillingWrapperService
		},
		OpdBillingHttpService,
    MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		DepartmentWrapperService,
		DepartmentHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		NurseStationWrapperService,
		NurseStationHttpService,
		PatientWrapperService,
		PatientHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		ClinicWrapperService,
		ClinicHttpService,
		HospitalClinicStateService,
    WardSetupWrapperService,
    WardSetupHttpService
	]
})
export class PayorBillingModule {}
