import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { OpdPayorRoutingModule } from "./opd-payor-routing.module";
import { OpdPayorLayoutComponent } from "./opd-payor-layout/opd-payor-layout.component";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { TabLinksModule } from "../../../../../ui/tabs/tab-links/tab-links.module";
import { TranslocoModule } from "@jsverse/transloco";
import { CardComponent } from "../../../../../ui/cards/card/card.component";
import { ButtonComponent } from "../../../../../ui/button/button.component";
import { IconComponent } from "../../../../../ui/icon/icon.component";
import { ErrorHandlerComponent } from "../../../../../shared/components/wrapper/error-handler/error-handler.component";
import { GenericTableModule } from "../../../../../ui/tables/generic-table/generic-table.module";
import { InputDateRangeComponent } from "../../../../../ui/controls/input-date-range/input-date-range.component";
import { SelectComponent } from "../../../../../ui/controls/select/select.component";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { OpdBillingWrapperService } from "@shared/services/local-services/wrapper/opd-billing-wrapper.service";
import { OpdBillingHttpService } from "@shared/services/local-services/http/opd-billing-http.service";
import { ChipSetComponent } from "../../../../../ui/chips/chip-set/chip-set.component";
import { BlockEmptyComponent } from "../../../../../ui/blocks/block-empty/block-empty.component";
import { FlagComponent } from "../../../../../ui/flag/flag.component";

@NgModule({
	declarations: [OpdPayorLayoutComponent, PatientListComponent],
	imports: [
    CommonModule,
    OpdPayorRoutingModule,
    TabLinksModule,
    TranslocoModule,
    CardComponent,
    ButtonComponent,
    IconComponent,
    ErrorHandlerComponent,
    GenericTableModule,
    InputDateRangeComponent,
    SelectComponent,
    ChipSetComponent,
    BlockEmptyComponent,
    FlagComponent
],
	providers: [
		HospitalHttpService,
		HospitalWrapperService,
		HospitalClinicStateService,
		{
			provide: BillingDataWrapperService,
			useClass: OpdBillingWrapperService
		},
		OpdBillingHttpService
	]
})
export class OpdPayorModule {}
