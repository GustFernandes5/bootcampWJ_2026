/*******************************************************************************
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 ******************************************************************************/
package org.apache.sling.scripting.sightly.apps.bootcamp__002d__gustavo.components.xfpage;

import java.io.PrintWriter;
import java.util.Collection;
import javax.script.Bindings;

import org.apache.sling.scripting.sightly.render.RenderUnit;
import org.apache.sling.scripting.sightly.render.RenderContext;

public final class customheaderlibs__002e__html extends RenderUnit {

    @Override
    protected final void render(PrintWriter out,
                                Bindings bindings,
                                Bindings arguments,
                                RenderContext renderContext) {
// Main Template Body -----------------------------------------------------------------------------

Object _global_clientlib = null;
Object _global_page = null;
Collection var_collectionvar5_list_coerced$ = null;
Object _global_var_elementpluginvoidelements17 = null;
Collection var_attrmap19_list_coerced$ = null;
out.write("\n\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, shrink-to-fit=no\"/>\n");
_global_clientlib = renderContext.call("use", "/libs/granite/sightly/templates/clientlib.html", obj());
{
    Object var_templatevar0 = renderContext.getObjectModel().resolveProperty(_global_clientlib, "js");
    {
        String var_templateoptions1_field$_categories = "bootcamp-gustavo.dependencies";
        {
            java.util.Map var_templateoptions1 = obj().with("categories", var_templateoptions1_field$_categories);
            callUnit(out, renderContext, var_templatevar0, var_templateoptions1);
        }
    }
}
out.write("\n");
_global_clientlib = renderContext.call("use", "/libs/granite/sightly/templates/clientlib.html", obj());
{
    Object var_templatevar2 = renderContext.getObjectModel().resolveProperty(_global_clientlib, "css");
    {
        String var_templateoptions3_field$_categories = "bootcamp-gustavo.base";
        {
            java.util.Map var_templateoptions3 = obj().with("categories", var_templateoptions3_field$_categories);
            callUnit(out, renderContext, var_templatevar2, var_templateoptions3);
        }
    }
}
out.write("\n\n\n");
{
    Object var_resourcecontent4 = renderContext.call("includeResource", "contexthub", obj().with("resourceType", "granite/contexthub/components/contexthub"));
    out.write(renderContext.getObjectModel().toString(var_resourcecontent4));
}
out.write("\n\n");
_global_page = renderContext.call("use", com.adobe.cq.wcm.core.components.models.Page.class.getName(), obj());
{
    Object var_collectionvar5 = renderContext.getObjectModel().resolveProperty(_global_page, "htmlPageItems");
    {
        long var_size6 = ((var_collectionvar5_list_coerced$ == null ? (var_collectionvar5_list_coerced$ = renderContext.getObjectModel().toCollection(var_collectionvar5)) : var_collectionvar5_list_coerced$).size());
        {
            boolean var_notempty7 = (var_size6 > 0);
            if (var_notempty7) {
                {
                    long var_end10 = var_size6;
                    {
                        boolean var_validstartstepend11 = (((0 < var_size6) && true) && (var_end10 > 0));
                        if (var_validstartstepend11) {
                            if (var_collectionvar5_list_coerced$ == null) {
                                var_collectionvar5_list_coerced$ = renderContext.getObjectModel().toCollection(var_collectionvar5);
                            }
                            long var_index12 = 0;
                            for (Object item : var_collectionvar5_list_coerced$) {
                                {
                                    boolean var_traversal14 = (((var_index12 >= 0) && (var_index12 <= var_end10)) && true);
                                    if (var_traversal14) {
                                        out.write("\n    ");
                                        {
                                            boolean var_testvariable20 = (org.apache.sling.scripting.sightly.compiler.expression.nodes.BinaryOperator.strictEq(renderContext.getObjectModel().resolveProperty(renderContext.getObjectModel().resolveProperty(item, "location"), "name"), "header"));
                                            if (var_testvariable20) {
_global_var_elementpluginvoidelements17 = (new Object[] {"area", "col", "img", "wbr", "link", "hr", "source", "br", "input", "param", "meta", "embed", "track", "base"});
                                                {
                                                    Object var_tagvar15 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(renderContext.getObjectModel().resolveProperty(item, "element"), "name"), "unsafe");
                                                    {
                                                        boolean var_tagallowed16 = (!(!renderContext.getObjectModel().toBoolean(var_tagvar15)));
                                                        if (var_tagallowed16) {
                                                            out.write("<");
                                                            out.write(renderContext.getObjectModel().toString(var_tagvar15));
                                                        }
                                                        if (!var_tagallowed16) {
                                                            out.write("<script");
                                                        }
                                                        {
                                                            Object var_attrmap19 = renderContext.getObjectModel().resolveProperty(item, "attributes");
                                                            {
                                                                java.util.Map var_ignoredattributes21 = obj();
                                                                if (var_attrmap19_list_coerced$ == null) {
                                                                    var_attrmap19_list_coerced$ = renderContext.getObjectModel().toCollection(var_attrmap19);
                                                                }
                                                                long var_attrindex24 = 0;
                                                                for (Object var_attrname22 : var_attrmap19_list_coerced$) {
                                                                    {
                                                                        Object var_attrnameescaped23 = renderContext.call("xss", var_attrname22, "attributeName");
                                                                        if (renderContext.getObjectModel().toBoolean(var_attrnameescaped23)) {
                                                                            {
                                                                                Object var_isignoredattr25 = var_ignoredattributes21.get(var_attrname22);
                                                                                if (!renderContext.getObjectModel().toBoolean(var_isignoredattr25)) {
                                                                                    {
                                                                                        Object var_attrcontent26 = renderContext.getObjectModel().resolveProperty(var_attrmap19, var_attrname22);
                                                                                        {
                                                                                            Object var_attrcontentescaped27 = renderContext.call("xss", var_attrcontent26, "attribute", var_attrnameescaped23);
                                                                                            {
                                                                                                boolean var_shoulddisplayattr28 = (((null != var_attrcontentescaped27) && (!"".equals(var_attrcontentescaped27))) && ((!"".equals(var_attrcontent26)) && (!((Object)false).equals(var_attrcontent26))));
                                                                                                if (var_shoulddisplayattr28) {
                                                                                                    out.write(" ");
                                                                                                    out.write(renderContext.getObjectModel().toString(var_attrnameescaped23));
                                                                                                    {
                                                                                                        boolean var_istrueattr29 = (((Object)true).equals(var_attrcontent26));
                                                                                                        if (!var_istrueattr29) {
                                                                                                            out.write("=\"");
                                                                                                            out.write(renderContext.getObjectModel().toString(var_attrcontentescaped27));
                                                                                                            out.write("\"");
                                                                                                        }
                                                                                                    }
                                                                                                }
                                                                                            }
                                                                                        }
                                                                                    }
                                                                                }
                                                                            }
                                                                        }
                                                                    }
                                                                    var_attrindex24++;
                                                                }
                                                            }
                                                            var_attrmap19_list_coerced$ = null;
                                                        }
                                                        if (var_tagallowed16) {
                                                            out.write(">");
                                                        }
                                                        if (!var_tagallowed16) {
                                                            out.write(">");
                                                        }
                                                        if (var_tagallowed16) {
                                                            {
                                                                boolean var_selfclosingtag18 = (org.apache.sling.scripting.sightly.compiler.expression.nodes.BinaryOperator.inOp(var_tagvar15, _global_var_elementpluginvoidelements17 instanceof String ? _global_var_elementpluginvoidelements17 : renderContext.getObjectModel().toCollection(_global_var_elementpluginvoidelements17)));
                                                                if (!var_selfclosingtag18) {
                                                                    out.write("</");
                                                                    out.write(renderContext.getObjectModel().toString(var_tagvar15));
                                                                    out.write(">");
                                                                }
                                                            }
                                                        }
                                                        if (!var_tagallowed16) {
                                                            out.write("</script>");
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                        out.write("\n");
                                    }
                                }
                                var_index12++;
                            }
                        }
                    }
                }
            }
        }
    }
    var_collectionvar5_list_coerced$ = null;
}
out.write("\n\n\n");


// End Of Main Template Body ----------------------------------------------------------------------
    }



    {
//Sub-Templates Initialization --------------------------------------------------------------------



//End of Sub-Templates Initialization -------------------------------------------------------------
    }

}

