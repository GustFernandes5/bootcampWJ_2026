/*
 * ************************************************************************
 *
 *  ADOBE CONFIDENTIAL
 *  ___________________
 *
 *   (c) Copyright 2012 Adobe Systems Incorporated
 *   All Rights Reserved.
 *
 *  NOTICE:  All information contained herein is, and remains
 *  the property of Adobe Systems Incorporated and its suppliers,
 *  if any.  The intellectual and technical concepts contained
 *  herein are proprietary to Adobe Systems Incorporated and its
 *  suppliers and may be covered by U.S. and Foreign Patents,
 *  patents in process, and are protected by trade secret or copyright law.
 *  Dissemination of this information or reproduction of this material
 *  is strictly forbidden unless prior written permission is obtained
 *  from Adobe Systems Incorporated.
 * ************************************************************************
 */

/*
 * rs2dv - v2.0.1 - 2014-02-26 (60e9405)
 * Copyright (c) 2014 Adobe Systems, Inc. All Rights Reserved.
 */

/**
 * Parses Reporting Services data into parallel arrays
 * that can be used as mappings/settings in DV.
 * Options can be specified to limit data that is returned.
 * The returned object (dvd) is made up of the following parallel arrays:
 * - value: count / size / value for that index
 * - date: date object for the value, these can all be the same or be over a range
 * - category: filter name
 * - label: metric name
 * - groups: array of facet names for the filter
 * - metric_series: unique identifier for data set ignoring filter ( metric_series_name + ':m' + metric ref id )
 * - metric_series_name: human readable identifier for data set (data store + metric name)
 * - series: unique identifier for the data set ( series_name + ':m' + metric ref id + 'f' + filter ref id )
 * - series_name: human readable identifier for the data set (filter name + metric name + data store)
 * It also includes arrays that aren't directly given to DV but can be used to munge data
 * - cell: reference to the actual data cell (3-dim data) in data
 * - filter: filter obj
 * - metric: metric obj
 * - facets: array of facet obj
 **/
(function(global) {
    'use strict';

    function rs2dv(rsdata, opts){

        // Handle calling new rs2dv
        if (this instanceof rs2dv) {
            return this;
        }

        var options = opts || {}, i = 0, filterMax = options.displayCount || -1,
            showNone = options.showNone, dvd = {}, dvalue = (dvd.value = []),
            dorigValue = (dvd.origValue = []), dlowerBound = (dvd.lowerBound = []), dupperBound = (dvd.upperBound = []),
            dseries = (dvd.series = []), dseriesname = (dvd.series_name = []),
            dmetricseries = (dvd.metric_series = []), dmetricseriesname = (dvd.metric_series_name = []),
            ddate = (dvd.date = []),
            dcategory = (dvd.category = []), dlabel = (dvd.label = []),
            dgroups = (dvd.groups = []), dfacets = (dvd.facets = []),
            dcell = (dvd.cell = []), dfilter = (dvd.filter = []),
            showMetrics = options.showMetrics || false, dmetric = (dvd.metric = []);

        var	filter_ref, date_ref, cell,
            metric, filter, f_name, m_name, date, s_name,
            m, mm, f, ff, d, dd, series_name,
            c, cc, facet, facets, facet_names,
            multipleMetrics = rsdata.metrics.length > 1,
            multipleFilters = false, multipleDataStores = false;
        // Set multiple filters/datastores flags
        if (rsdata.filters.length > 1) {
            rsdata.filters.some(function(filter, i, filters){
                if (i > 0 && !multipleDataStores) {
                    multipleDataStores = (filter.data_store !== filters[i-1].data_store);
                }
                if (i > 0 && !multipleFilters) {
                    multipleFilters = ((filter.info && filter.info.name || '') !==
                        (filters[i-1].info && filters[i-1].info.name || ''));
                }
                return multipleFilters && multipleDataStores; // discovered both flags
            });
        }
        // The rs data can be any combination of metrics, filters and dates with associated data
        // So we need to break it up into arrays for each combination
        // The base of each combination will be the metric
        for (m = 0, mm = rsdata.metrics.length; m < mm; ++m) {
            metric = rsdata.metrics[m];
            m_name = (metric.name || metric.id || '') + ''; // force string
            filter_ref = metric.filter_ref; // get the filter(s) associated with the metric
            date_ref = metric.date_ref; // get the date range(s) associated with the metric
            // limit the number of filters per metric
            ff = (filterMax >= 0) ? Math.min(filterMax, filter_ref.length) : filter_ref.length; // max # of filters
            for (f = 0; f < ff; ++f) {
                filter = rsdata.filters[filter_ref[f]];
                if (!filter.facet_ref) { filter.facet_ref = []; } // handle no facets

                // populate facet array
                facets = [];
                facet_names = [];
                for (c=0, cc=filter.facet_ref.length; c<cc; ++c) {
                    facet = rsdata.facets[filter.facet_ref[c]];
                    facets.push(facet);
                    facet_names.push(facet.info && facet.info.name || '');
                }

                // hide undefined filters if the showNone option is set
                if ((filter.info && filter.info.id === 0) && !showNone) {
                    if (ff < filter_ref.length) { ++ff; } // still manage max filters but don't go out of bounds
                    continue;
                }

                f_name = (filter.info && filter.info.name || '') + ''; // force string
                s_name = filter.data_store_name || (filter.data_store && filter.data_store.replace('dms/', '') || '');
                for (d = 0, dd = date_ref.length; d < dd; ++d) {
                    date = rsdata.dates[date_ref[d]];
                    cell = rsdata.data[filter_ref[f]][date_ref[d]][m]; // three dimensional hash filter:date:metric

                    // When a transform is specified on the request, val will be the transformed value and
                    // orig_val will be the original, untransformed value.  When a transform fails, the
                    // status will be 'transform_error'. At that point, val will be essentially useless but
                    // orig_val will continue to be a valid, untransformed value.
                    dvalue[i] = ('invalid' === cell.status || 'transform_error' === cell.status || 'calc_error' === cell.status) ? undefined : (+cell.val || 0);
                    dorigValue[i] = 'invalid' === cell.status ? undefined : (+cell.orig_val || 0);

                    // These will be provided as a result of the anomaly transform. If there were any status problems,
                    // we'll reset to undefined rather than messing around with a bunk value.
                    dlowerBound[i] = ('invalid' === cell.status || 'transform_error' === cell.status) ? undefined : (+cell.lower_bound || 0);
                    dupperBound[i] = ('invalid' === cell.status || 'transform_error' === cell.status) ? undefined : (+cell.upper_bound || 0);

                    // Store the date
                    ddate[i] = new Date(date.val);
                    // Store the category name (filter name)
                    dcategory[i] = f_name;
                    // Store the metric name
                    dlabel[i] = m_name;

                    // Create two different series, each with a unique id and a label
                    // First series is a combination of metric/datastore
                    // This will be used for any chart that used the filter as the y axis (bar)
                    // In this series label, the metric will always be displayed and the datastore if they are different
                    // ex: MetricName -- same data store
                    // ex: DataStore   MetricName -- different data stores
                    dmetricseriesname[i] = ((multipleDataStores) ? s_name + '   ' : '') + m_name;
                    dmetricseries[i] = dmetricseriesname[i] + ':m' + metric.ref_id;

                    // Second series is a combination of filter/metric/datastore
                    // This will be used for most charts like trends or points
                    // In this series label, the filter is always displayed and the datastore if they are different
                    // The metric is added if the user forces it using the 'showMetrics' option or
                    // if there are multiple metrics or we only have one filter (usually both of these are true if one is)
                    // ex: FilterName
                    // ex: DataStore   FilterName
                    // ex: FilterName (MetricName)
                    // ex: DataStore   FilterName (MetricName)
                    series_name = [];
                    if (multipleDataStores) { series_name.push(s_name); }
                    if (dcategory[i].length) { series_name.push(dcategory[i]); } // always display filter name if available
                    dseriesname[i] = series_name.join('   ');

                    // Append metric name if necessary
                    if (dseriesname[i].length === 0) { dseriesname[i] = m_name; }
                    else if ((showMetrics || multipleMetrics || !multipleFilters) && m_name.length) {
                        dseriesname[i] += ' (' + m_name + ')';
                    }
                    dseries[i] = dseriesname[i] +':m' + metric.ref_id + 'f' + filter.ref_id;

                    // Handle any faceting by assigning to groups
                    dgroups[i] = facet_names;
                    // meta
                    dfilter[i] = filter;
                    dmetric[i] = metric;
                    dcell[i] = cell;
                    dfacets[i] = facets;
                    ++i;
                }
            }
        }
        return dvd;
    }

    // Hold onto previous rs2dv variable so it can be restored when calling noConflict().
    var previousRS2DV = global.rs2dv;
    rs2dv.noConflict = function() {
        global.rs2dv = previousRS2DV;
        return this;
    };

    // Backwards compatible convert defintion
    rs2dv.prototype.convert = function() {
        return rs2dv.apply(null, arguments);
    };

    // Handle different requires/loaders
    global.rs2dv = rs2dv; // always set global (this addresses an issue in CloudViz-all when using module.exports)
    if ('function' === typeof define && define.amd) {
        define(function() { return rs2dv; }); // amd
    }
    else if ('undefined' === typeof exports) { global.rs2dv = rs2dv; } // browser, explicit global
    else if ('object' !== typeof module || !module.exports) { exports.rs2dv = rs2dv; } // commonjs
    else { module.exports = rs2dv; } // node
}(this));
