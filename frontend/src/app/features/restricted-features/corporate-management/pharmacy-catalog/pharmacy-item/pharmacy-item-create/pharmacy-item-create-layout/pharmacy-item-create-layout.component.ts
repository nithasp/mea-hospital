import { Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";

@Component({
	selector: "app-pharmacy-item-create-layout",
	templateUrl: "./pharmacy-item-create-layout.component.html",
	styleUrls: ["./pharmacy-item-create-layout.component.scss"]
})
export class PharmacyItemCreateLayoutComponent extends BaseComponent implements OnInit, OnDestroy {
	public isPermissionLoading: boolean = true;
	public pharmacyId: number = 0;
	public menuTabList: IInnerSideMenuList[] = [];

	constructor(
		private translocoService: TranslocoService,
		private corpPharmacyItemService: CorpPharmacyItemWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		activateRoute: ActivatedRoute
	) {
		super();

		activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!isNaN(params.id)) this.pharmacyId = Number(params.id);

			this._setupMatTab();
		});
	}

	ngOnInit(): void {
		this.catalogPricingStateService.currentItemFormData$.pipe(this.pickUntil()).subscribe(res => {
			if (!res) return;

			if (res.value.id) {
				this.menuTabList[0].link = `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${res.value.id}`;
				if (res.value.permission_control === true || res.value.permission_control === "Y") {
					this.getItemPermission(res.value.id);
				} else {
					this.menuTabList[2].isDisabled = true;
				}
			} else {
				this.menuTabList[2].isDisabled = true;
			}
		});
	}

	public getItemPermission(pharmacyId: number) {
		this.corpPharmacyItemService
			.getPharmacyItemPermission({ item_id: pharmacyId, type: "drug_item" })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.menuTabList[2].link = `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${pharmacyId}/permission-control/${response.id}/users`;

					this.menuTabList[2].isDisabled = false;
				}
			});
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.catalogPricingStateService.clearState();
	}

	private _setupMatTab(): void {
		this.menuTabList = [
			{
				title: this.translocoService.selectTranslate("pharmacy_item", {}, "corpPharmacyCatalog"),
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${
					this.pharmacyId > 0 ? this.pharmacyId : "create"
				}`,
				isDynamic: false
			},
			{
				title: this.translocoService.selectTranslate("pricing", {}, "corpPharmacyCatalog"),
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${this.pharmacyId}/pricing`,
				isDynamic: false,
				isDisabled: false
			},
			{
				title: this.translocoService.selectTranslate("permission_control", {}, "corpPharmacyCatalog"),
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${this.pharmacyId}/permission-control`,
				isDynamic: false,
				isDisabled: true
			}
		];
	}
}
