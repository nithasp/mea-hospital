import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';

@Component({
  selector: 'app-medical-package-catalog-layout',
  templateUrl: './medical-package-catalog-layout.component.html',
  styleUrl: './medical-package-catalog-layout.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpMedicalPackageCatalog" }]
})
export class MedicalPackageCatalogLayoutComponent {
  public toggleListUrl = [
		"/corporate-management/medical-package-catalog/package-item"
  ];

  constructor( 
    public router: Router, 
    private route: ActivatedRoute,
  ) {}
}
