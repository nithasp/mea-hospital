import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { IpdPayorRoutingModule } from "./ipd-payor-routing.module";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { IpdPayorLayoutComponent } from "./ipd-payor-layout/ipd-payor-layout.component";
import { TabLinksModule } from "../../../../../ui/tabs/tab-links/tab-links.module";
import { TranslocoModule } from "@jsverse/transloco";
import { CardComponent } from "../../../../../ui/cards/card/card.component";
import { ButtonComponent } from "../../../../../ui/button/button.component";
import { IconComponent } from "../../../../../ui/icon/icon.component";
import { ErrorHandlerComponent } from "../../../../../shared/components/wrapper/error-handler/error-handler.component";
import { InputDateRangeComponent } from "../../../../../ui/controls/input-date-range/input-date-range.component";
import { SelectComponent } from "../../../../../ui/controls/select/select.component";
import { FlagComponent } from "../../../../../ui/flag/flag.component";
import { GenericTableModule } from "../../../../../ui/tables/generic-table/generic-table.module";
import { BlockEmptyComponent } from "../../../../../ui/blocks/block-empty/block-empty.component";
import { ChipSetComponent } from "../../../../../ui/chips/chip-set/chip-set.component";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { IpdBillingWrapperService } from "@shared/services/local-services/wrapper/ipd-billing-wrapper.service";
import { IpdBillingHttpService } from "@shared/services/local-services/http/ipd-billing-http.service";

@NgModule({
	declarations: [IpdPayorLayoutComponent, PatientListComponent],
	imports: [
		CommonModule,
		IpdPayorRoutingModule,
		TabLinksModule,
		TranslocoModule,
		CardComponent,
		ButtonComponent,
		IconComponent,
		ErrorHandlerComponent,
		InputDateRangeComponent,
		SelectComponent,
		FlagComponent,
		GenericTableModule,
		BlockEmptyComponent,
		ChipSetComponent
	],
	providers: [
		HospitalHttpService,
		HospitalWrapperService,
		HospitalClinicStateService,
		{
			provide: BillingDataWrapperService,
			useClass: IpdBillingWrapperService
		},
		IpdBillingHttpService
	]
})
export class IpdPayorModule {}
