import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { BasePricingComponent } from "../../../base-pricing/base-pricing.component";

import { LabSetupPricingComponent } from "./lab-setup-pricing.component";
import { LabSetupPricingRoutingModule } from "./lab-setup-pricing-routing.module";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { LabItemHttpService } from "@shared/services/local-services/http/corp-lab-item-http.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

@NgModule({
	declarations: [LabSetupPricingComponent],
	imports: [CommonModule, LabSetupPricingRoutingModule, BasePricingComponent],
	providers: [
		LabCatLogHttpService,
		CorpCatalogMasterHttpService,
		LabItemWrapperService,
		LabItemHttpService,
		ConfirmationGuard
	]
})
export class LabSetupPricingModule {}
