import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { ReturnMedicationRoutingModule } from "./return-medication-routing.module";
import { ReturnMedicationComponent } from "./return-medication.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ReturnMedicationHelper } from "./return-medication.helper";
import { IpdPatientWorkListReturnMedicationWrapperService } from "@shared/services/local-services/wrapper/ipd-worklist-return-medication-wrapper.service";
import { IpdWorkListReturnMedicationHttpService } from "@shared/services/local-services/http/ipd-work-list-return-medication-http.service";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { MedicationDataPipe } from "./medication-data.pipe";

@NgModule({
	declarations: [ReturnMedicationComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		ReturnMedicationRoutingModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		CardComponent,
		ChipComponent,
		MedicationDataPipe
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
		ReturnMedicationHelper,
		IpdPatientWorkListReturnMedicationWrapperService,
		IpdWorkListReturnMedicationHttpService
	]
})
export class ReturnMedicationModule {}
