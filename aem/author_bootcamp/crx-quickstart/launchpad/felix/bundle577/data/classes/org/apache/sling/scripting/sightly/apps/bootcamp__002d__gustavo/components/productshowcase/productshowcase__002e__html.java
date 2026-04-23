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
package org.apache.sling.scripting.sightly.apps.bootcamp__002d__gustavo.components.productshowcase;

import java.io.PrintWriter;
import java.util.Collection;
import javax.script.Bindings;

import org.apache.sling.scripting.sightly.render.RenderUnit;
import org.apache.sling.scripting.sightly.render.RenderContext;

public final class productshowcase__002e__html extends RenderUnit {

    @Override
    protected final void render(PrintWriter out,
                                Bindings bindings,
                                Bindings arguments,
                                RenderContext renderContext) {
// Main Template Body -----------------------------------------------------------------------------

Object _global_model = null;
Collection var_collectionvar2_list_coerced$ = null;
_global_model = renderContext.call("use", com.bootcamp.core.models.ProductShowcase.class.getName(), obj());
out.write("\n\n");
{
    boolean var_testvariable0 = (!renderContext.getObjectModel().toBoolean(renderContext.getObjectModel().resolveProperty(_global_model, "empty")));
    if (var_testvariable0) {
        out.write("<div class=\"cmp-product-showcase\">\n    <h2 class=\"cmp-product-showcase__title\">");
        {
            Object var_1 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(_global_model, "sectionTitle"), "text");
            out.write(renderContext.getObjectModel().toString(var_1));
        }
        out.write("</h2>\n\n    <div class=\"cmp-product-showcase__grid\">\n        ");
        {
            Object var_collectionvar2 = renderContext.getObjectModel().resolveProperty(_global_model, "products");
            {
                long var_size3 = ((var_collectionvar2_list_coerced$ == null ? (var_collectionvar2_list_coerced$ = renderContext.getObjectModel().toCollection(var_collectionvar2)) : var_collectionvar2_list_coerced$).size());
                {
                    boolean var_notempty4 = (var_size3 > 0);
                    if (var_notempty4) {
                        {
                            long var_end7 = var_size3;
                            {
                                boolean var_validstartstepend8 = (((0 < var_size3) && true) && (var_end7 > 0));
                                if (var_validstartstepend8) {
                                    if (var_collectionvar2_list_coerced$ == null) {
                                        var_collectionvar2_list_coerced$ = renderContext.getObjectModel().toCollection(var_collectionvar2);
                                    }
                                    long var_index9 = 0;
                                    for (Object product : var_collectionvar2_list_coerced$) {
                                        {
                                            boolean var_traversal11 = (((var_index9 >= 0) && (var_index9 <= var_end7)) && true);
                                            if (var_traversal11) {
                                                out.write("\n            <div");
                                                {
                                                    String var_attrcontent12 = ("cmp-product-showcase__card " + renderContext.getObjectModel().toString(renderContext.call("xss", (renderContext.getObjectModel().toBoolean(renderContext.getObjectModel().resolveProperty(product, "highlight")) ? "cmp-product-showcase__card--highlight" : ""), "attribute")));
                                                    out.write(" class=\"");
                                                    out.write(renderContext.getObjectModel().toString(var_attrcontent12));
                                                    out.write("\"");
                                                }
                                                out.write(">\n                <div class=\"cmp-product-showcase__card-header\">\n                    <span class=\"cmp-product-showcase__sku\">");
                                                {
                                                    Object var_13 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(product, "sku"), "text");
                                                    out.write(renderContext.getObjectModel().toString(var_13));
                                                }
                                                out.write("</span>\n                    ");
                                                {
                                                    Object var_testvariable14 = renderContext.getObjectModel().resolveProperty(product, "highlight");
                                                    if (renderContext.getObjectModel().toBoolean(var_testvariable14)) {
                                                        out.write("<span class=\"cmp-product-showcase__badge\">Destaque</span>");
                                                    }
                                                }
                                                out.write("\n                </div>\n                <h3 class=\"cmp-product-showcase__name\">");
                                                {
                                                    Object var_15 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(product, "name"), "text");
                                                    out.write(renderContext.getObjectModel().toString(var_15));
                                                }
                                                out.write("</h3>\n                <p class=\"cmp-product-showcase__description\">");
                                                {
                                                    Object var_16 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(product, "description"), "text");
                                                    out.write(renderContext.getObjectModel().toString(var_16));
                                                }
                                                out.write("</p>\n                <div class=\"cmp-product-showcase__footer\">\n                    <span class=\"cmp-product-showcase__price\">");
                                                {
                                                    Object var_17 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(product, "formattedPrice"), "text");
                                                    out.write(renderContext.getObjectModel().toString(var_17));
                                                }
                                                out.write("</span>\n                    ");
                                                {
                                                    Object var_testvariable18 = renderContext.getObjectModel().resolveProperty(product, "techStack");
                                                    if (renderContext.getObjectModel().toBoolean(var_testvariable18)) {
                                                        out.write("<span class=\"cmp-product-showcase__tech\">");
                                                        {
                                                            Object var_19 = renderContext.call("xss", renderContext.getObjectModel().resolveProperty(product, "techStack"), "text");
                                                            out.write(renderContext.getObjectModel().toString(var_19));
                                                        }
                                                        out.write("</span>");
                                                    }
                                                }
                                                out.write("\n                </div>\n            </div>\n        ");
                                            }
                                        }
                                        var_index9++;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            var_collectionvar2_list_coerced$ = null;
        }
        out.write("\n    </div>\n</div>");
    }
}
out.write("\n\n");
{
    Object var_testvariable20 = renderContext.getObjectModel().resolveProperty(_global_model, "empty");
    if (renderContext.getObjectModel().toBoolean(var_testvariable20)) {
        out.write("<div class=\"cmp-product-showcase--empty\">\n    <p>Nenhum produto disponivel. Verifique a configuracao da URL da API.</p>\n</div>");
    }
}


// End Of Main Template Body ----------------------------------------------------------------------
    }



    {
//Sub-Templates Initialization --------------------------------------------------------------------



//End of Sub-Templates Initialization -------------------------------------------------------------
    }

}

