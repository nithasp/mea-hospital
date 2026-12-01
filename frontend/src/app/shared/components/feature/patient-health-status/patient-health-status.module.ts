import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { AllergyComponent } from "@shared/components/feature/patient-health-status/allergy/allergy.component";
import { PatientHealthStatusComponent } from "@shared/components/feature/patient-health-status/patient-health-status.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { PatientHealthStatusHttpService } from "@shared/services/local-services/http/patient-health-status-http.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AddictionComponent } from "./addiction/addiction.component";
import { ChronicDiseaseComponent } from "./chronic-disease/chronic-disease.component";
import { FamilyHistoryComponent } from "./family-history/family-history.component";
import { PastHistoryComponent } from "./past-history/past-history.component";
import { PatientVaccinationComponent } from "./patient-vaccination/patient-vaccination.component";
import { PregnancyComponent } from "./pregnancy/pregnancy.component";
import { SurgeryHistoryComponent } from "./surgery-history/surgery-history.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";

@NgModule({
	declarations: [
		AllergyComponent,
		PatientHealthStatusComponent,
		PregnancyComponent,
		ChronicDiseaseComponent,
		PastHistoryComponent,
		FamilyHistoryComponent,
		SurgeryHistoryComponent,
		PatientVaccinationComponent,
		AddictionComponent
	],
	imports: [
		CommonModule,
		IconComponent,
		ButtonComponent,
		TranslocoModule,
		TabComponent,
		ChipSetComponent,
		LoaderContentComponent,
		CardInnerComponent,
		IsEmptyPipe,
		TextInfoComponent,
		BlockInfoDetailComponent,
		CommonDatePipe,
		ChipComponent,
		BlockEmptyComponent,
		TextBadgeComponent,
    EntityUpdatedAtInfoComponent
	],
	exports: [
		AllergyComponent,
		PregnancyComponent,
		ChronicDiseaseComponent,
		PastHistoryComponent,
		FamilyHistoryComponent,
		SurgeryHistoryComponent,
		PatientVaccinationComponent,
		SurgeryHistoryComponent,
		AddictionComponent
	],
	providers: [PatientHealthStatusWrapperService, PatientHealthStatusHttpService]
})
export class PatientHealthStatusModule {}
