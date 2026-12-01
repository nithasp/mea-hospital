import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatDate, getCurrentDateTime, isAfterSameDay } from "@shared/functions";
import { InventoryMasterSupplierForm } from "@shared/models/forms/inventory-master-supplier.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize, forkJoin } from "rxjs";

@Component({
  selector: 'app-company-info',
  templateUrl: './company-info.component.html',
  styleUrls: ['./company-info.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class CompanyInfoComponent  extends BaseComponent implements OnInit, AfterViewInit {
	@Input() supplierForm: FormGroup<InventoryMasterSupplierForm>;
	@Input() supplierDetails: InventoryMasterSupplierViewModel;
	public companyRemarkFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "company_remark_name",
		is_active: 1
	};
	constructor(
		private router: Router,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private sharedWrapperService: SharedWrapperService,
	) {
		super();
	}

	ngOnInit(): void {
	}

	ngAfterViewInit(): void {}


	public companyRemarkListApi = (filters: ICommonFiltersV2 | any) => {
    filters.is_active = this.companyRemarkFilter.is_active;
    filters.search_in = this.companyRemarkFilter.search_in;
		return this.otherSetupWrapperService.getCompanyRemarkAutoCompeleteOptions(filters);
	};

  public onCreateDateChanged() {
		const startDate = formatDate(this.supplierForm.controls.create_date.value as string, "DD-MM-YYYY");
		const currentDate = getCurrentDateTime("DD-MM-YYYY");

		this.supplierForm.controls.company_status.setValue(!isAfterSameDay(startDate, currentDate));
	}

}
