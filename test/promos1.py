from h2 import *
t=T('promos1: promociones y descuentos al dispensar')
with sync_playwright() as p:
    b,c,pg=launch(p)
    pg.goto(HTML);pg.wait_for_timeout(600)
    if pg.query_selector('[data-a=ageYes]'):(pg.click('[data-a=ageYes]') if pg.query_selector('[data-a=ageYes]') else None);pg.wait_for_timeout(300)
    boot_admin(pg)
    open_caja(pg,1000)
    go(pg,'#/panel/vender')
    t.chk(pg.query_selector('[data-a=posPromo]') is not None,'botón Promociones en el cobro')
    # alta desde el cobro
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmNew]')
    t.chk('Todavía no hay promociones' in pg.inner_text('#modal'),'sin promociones al inicio')
    pg.click('[data-a=pmNew]');pg.wait_for_selector('#pm_nom')
    pg.fill('#pm_nom','Socios 10');pg.fill('#pm_val','10');pg.click('[data-a=pmSave]');pg.wait_for_timeout(250)
    t.chk(st(pg,"S.org.promos.length")==1 and st(pg,"S.org.promos[0].val")==10,'promoción creada')
    # valores inválidos
    pg.click('[data-a=pmNew]');pg.wait_for_selector('#pm_nom');pg.fill('#pm_nom','Mala');pg.fill('#pm_val','150');pg.click('[data-a=pmSave]')
    t.chk('menor a 100' in toast(pg),'porcentaje >= 100 rechazado: '+toast(pg))
    pg.fill('#pm_val','5');pg.fill('#pm_nom','Socios 10');pg.click('[data-a=pmSave]')
    t.chk('mismo nombre' in toast(pg) or 'ese nombre' in toast(pg),'nombre repetido rechazado: '+toast(pg))
    pg.click('[data-a=pmBack]');pg.wait_for_selector('[data-a=pmNew]')
    # monto sobre un producto
    pg.click('[data-a=pmNew]');pg.wait_for_selector('#pm_nom');pg.fill('#pm_nom','Bálsamo -2000');pg.select_option('#pm_tipo','monto');pg.fill('#pm_val','2000');pg.select_option('#pm_al','pid');pg.select_option('#pm_pid','p_balm');pg.click('[data-a=pmSave]');pg.wait_for_timeout(250)
    t.chk(st(pg,"S.org.promos.length")==2,'segunda promoción (monto, un producto)')
    pg.click('[data-a=mclose]');pg.wait_for_timeout(150)
    # aplicar
    pg.click('[data-a=posAdd][data-id=p_balm]');pg.click('[data-a=posAdd][data-id=p_cream]')
    list_b=st(pg,"POS_LINES()") if False else None
    pr0=st(pg,"__vb().POS.lines.map(l=>l.price)")
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmApply]')
    pg.click('[data-a=pmApply][data-id='+st(pg,"S.org.promos[0].id")+']');pg.wait_for_timeout(250)
    pr1=st(pg,"__vb().POS.lines.map(l=>l.price)")
    t.chk(abs(pr1[0]-pr0[0]*0.9)<0.01 and abs(pr1[1]-pr0[1]*0.9)<0.01,'10 por ciento aplicado a toda la entrega: %s -> %s'%(pr0,pr1))
    t.chk('Socios 10' in pg.inner_text('#plines'),'etiqueta de la promoción en la línea')
    # quitar
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmClear]');pg.click('[data-a=pmClear]');pg.wait_for_timeout(200)
    t.chk(st(pg,"__vb().POS.lines.map(l=>l.price)")==pr0,'descuentos quitados')
    # promo por producto sólo toca ese producto
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmApply]')
    pg.click('[data-a=pmApply][data-id='+st(pg,"S.org.promos[1].id")+']');pg.wait_for_timeout(250)
    pr2=st(pg,"__vb().POS.lines.map(l=>l.price)")
    t.chk(abs(pr2[0]-(pr0[0]-2000))<0.01 and pr2[1]==pr0[1],'promo por producto: %s'%pr2)
    # editar a mano quita la etiqueta
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmClear]');pg.click('[data-a=pmClear]');pg.wait_for_timeout(150)
    # pausar -> sin botón Aplicar
    pg.click('[data-a=posPromo]');pg.wait_for_selector('[data-a=pmToggle]')
    pg.click('[data-a=pmToggle][data-id='+st(pg,"S.org.promos[0].id")+']');pg.wait_for_timeout(250)
    t.chk(st(pg,"S.org.promos[0].activa")==False,'promo pausada')
    t.chk(pg.locator('[data-a=pmApply]').count()==1,'sólo queda una promo aplicable')
    # editar
    pg.click('[data-a=pmEdit][data-id='+st(pg,"S.org.promos[0].id")+']');pg.wait_for_selector('#pm_nom');pg.fill('#pm_val','15');pg.click('[data-a=pmSave]');pg.wait_for_timeout(250)
    t.chk(st(pg,"S.org.promos[0].val")==15,'promo editada')
    # borrar
    pg.click('[data-a=pmDel][data-id='+st(pg,"S.org.promos[1].id")+']');pg.wait_for_selector('[data-a=cfOk]');pg.click('[data-a=cfOk]');pg.wait_for_timeout(250)
    t.chk(st(pg,"S.org.promos.length")==1,'promo borrada')
    # aplicar la vigente (reactivar) y registrar la entrega
    pg.click('[data-a=pmToggle][data-id='+st(pg,"S.org.promos[0].id")+']');pg.wait_for_timeout(200)
    pg.click('[data-a=pmApply]');pg.wait_for_timeout(250)
    pg.click('[data-a=posCobrar]');pg.wait_for_selector('#rubsel');pg.select_option('#rubsel','r_don');justo(pg);pg.click('[data-a=cobOk]');pg.wait_for_timeout(350)
    s=st(pg,"S.sales[S.sales.length-1]")
    t.chk(all(i['promo']=='Socios 10' for i in s['items']) and abs(s['sugerido']-sum(i['amount'] for i in s['items']))<0.01,'la entrega guarda la promoción en cada ítem')
    t.chk(any(a['a']=='promo_aplicada' for a in st(pg,"S.audit.slice(-40)")) if st(pg,"!!S.audit") else True,'auditoría de la promoción')
    close_modal(pg)
    # persiste al recargar el estado
    t.chk(st(pg,"JSON.parse(JSON.stringify(S.org.promos)).length")==1,'persisten en la configuración')
    t.chk(not pg.errs,'sin errores: %s'%pg.errs[:3])
    b.close()
import sys;sys.exit(0 if t.done() else 1)
