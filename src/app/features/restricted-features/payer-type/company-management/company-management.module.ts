import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { IncomeTypeHttpService } from "@shared/services/local-services/http/income-type-http.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { CardComponent } from "@ui/cards/card/card.component";

import { ContactDetailsMultipleComponent } from "../../../../shared/components/wrapper/contact-details-multiple/contact-details-multiple.component";
import { PayerTypeSharedModule } from "../shared/payer-type-shared.module";

import { BasicInfoFormComponent } from "./company-management-create/basic-info-form/basic-info-form.component";
import { CompanyManagementCreateComponent } from "./company-management-create/company-management-create.component";
import { CompanyManagementLayoutComponent } from "./company-management-layout/company-management-layout.component";
import { CompanyManagementListComponent } from "./company-management-list/company-management-list.component";
import { CompanyManagementPlanCreateComponent } from "./company-management-plan-create/company-management-plan-create.component";
import { DuplicateFormCorporatePlanComponent } from "./company-management-plan-create/duplicate-form-corporate-plan/duplicate-form-corporate-plan.component";
import { PlanBasicDiscountFactorListComponent } from "./company-management-plan-create/plan-basic-discount-factor-list/plan-basic-discount-factor-list.component";
import { PlanDiscountFactoryHistoryLogComponent } from "./company-management-plan-create/plan-basic-discount-factor-list/plan-discount-factory-history-log/plan-discount-factory-history-log.component";
import { PlanBasicInfoFormComponent } from "./company-management-plan-create/plan-basic-info-form/plan-basic-info-form.component";
import { CompanyManagementPlanListComponent } from "./company-management-plan-list/company-management-plan-list.component";
import { CompanyManagementPlanViewComponent } from "./company-management-plan-view/company-management-plan-view.component";
import { CompanyManagementViewComponent } from "./company-management-view/company-management-view.component";
import { CompanyManagementRoutingModule } from "./company-management-routing.module";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";

@NgModule({
	providers: [
    IncomeTypeHttpService, 
    IncomeTypeWrapperService, 
    PayerTypeWrapperService, 
    PayerTypeHttpService,
		InsuranceManagementWrapperServices,
		InsuranceManagementHttpServices,
    GovernmentManagementWrapperServices,
    GovernmentManagementHttpServices,
  ],
	declarations: [
		CompanyManagementLayoutComponent,
		CompanyManagementViewComponent,
		CompanyManagementPlanCreateComponent,
		CompanyManagementPlanListComponent,
		CompanyManagementListComponent,
		CompanyManagementCreateComponent,
		CompanyManagementPlanViewComponent,
		BasicInfoFormComponent,
		PlanBasicInfoFormComponent,
		PlanBasicDiscountFactorListComponent,
		PlanDiscountFactoryHistoryLogComponent,
		DuplicateFormCorporatePlanComponent
	],
	imports: [
		CommonModule,
		CompanyManagementRoutingModule,
		CardComponent,
		PayerTypeSharedModule,
		ContactDetailsMultipleComponent,
		TranslocoModule
	]
})
export class CompanyManagementModule {}
