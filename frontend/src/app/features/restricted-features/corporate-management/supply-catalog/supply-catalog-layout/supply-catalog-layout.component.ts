import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";



@Component({
	selector: "app-supply-catalog-layout",
	templateUrl: "./supply-catalog-layout.component.html",
	styleUrls: ["./supply-catalog-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }]
})
export class SupplyCatalogLayoutComponent {
  
	public toggleListUrl = [
		"/corporate-management/supply-catalog/supply-item"];

  constructor( 
    public router: Router, 
    private route: ActivatedRoute,
  ) {

}}
