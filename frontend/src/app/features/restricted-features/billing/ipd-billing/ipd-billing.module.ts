import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IpdBillingRoutingModule } from "./ipd-billing-routing.module";
import { IpdBillingLayoutComponent } from "./ipd-billing-layout/ipd-billing-layout.component";
import { PageModule } from "@layout/page/page.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { CardComponent } from "@ui/cards/card/card.component";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { PatientListHelper } from "./patient-list/patient-list.helper";
import { MedicalRecordRequestModule } from "@shared/components/feature/request-patient-doc-dialog/medical-record-request.module";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { IpdBillingWrapperService } from "@shared/services/local-services/wrapper/ipd-billing-wrapper.service";
import { IpdBillingHttpService } from "@shared/services/local-services/http/ipd-billing-http.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";

@NgModule({
	declarations: [IpdBillingLayoutComponent, PatientListComponent],
	imports: [
		CommonModule,
		IpdBillingRoutingModule,
		BreadcrumbV2Component,
		PageModule,
		PageLayoutsModule,
		GenericTableModule,
		HeaderModule,
		TabLinksModule,
		TranslocoModule,
		ErrorHandlerComponent,
		ButtonComponent,
		IconComponent,
		ChipSetComponent,
		AvatarComponent,
		PageFiltersCompactComponent,
		FiltersComboComponent,
		InputDateRangeComponent,
		CardComponent,
		CardInnerComponent,
		MedicalRecordRequestModule,
    InputDateRangeComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		PatientListHelper,
		HospitalClinicStateService,
		StaffWrapperService,
		StaffHttpService,
		{
			provide: BillingDataWrapperService,
			useClass: IpdBillingWrapperService
		},
		IpdBillingHttpService,
		WardSetupWrapperService,
		WardSetupHttpService
	]
})
export class IpdBillingModule {}
